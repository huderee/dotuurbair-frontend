import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, FileText, Home, XCircle } from 'lucide-react';
import { api } from '../../api/client.js';

const FEE = { 1: 1000000, 2: 600000, 3: 500000, 4: 400000 };
const statusText = { pending: 'Хүлээгдэж буй', approved: 'Зөвшөөрсөн', rejected: 'Татгалзсан', cancelled: 'Цуцлагдсан' };
const typeText = {
  application: 'Дотуур байранд орох',
  leave: 'Чөлөө авах',
  room_change: 'Өрөө солих',
  maintenance: 'Засвар үйлчилгээ',
  other: 'Бусад',
};

function money(value) {
  return `${Number(value || 0).toLocaleString()}₮`;
}

export default function TeacherRequests() {
  const [list, setList] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [decision, setDecision] = useState({});
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const [a, b] = await Promise.all([api.get('/requests'), api.get('/rooms?hasSpace=true')]);
      setList(a.data.data || []);
      setRooms(b.data.data || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const source = filter === 'all' ? list : list.filter((item) => item.status === filter);
    return source.slice().sort((a, b) => (b.priority?.score || 0) - (a.priority?.score || 0));
  }, [filter, list]);

  const counts = useMemo(() => ({
    pending: list.filter((r) => r.status === 'pending').length,
    approved: list.filter((r) => r.status === 'approved').length,
    rejected: list.filter((r) => r.status === 'rejected').length,
    all: list.length,
  }), [list]);

  function matchingRooms(request) {
    const matched = rooms.filter((room) => {
      if (request.type !== 'application') return true;
      if (request.desiredBuilding && room.building !== request.desiredBuilding) return false;
      if (request.desiredFloor && room.floor !== request.desiredFloor) return false;
      if (room.gender !== 'mixed' && request.applicantInfo?.gender && room.gender !== request.applicantInfo.gender) return false;
      return room.occupied < room.capacity && room.status !== 'maintenance';
    });
    return matched.sort((a, b) => {
      if (request.preferredRoom?._id === a._id) return -1;
      if (request.preferredRoom?._id === b._id) return 1;
      return a.roomNumber.localeCompare(b.roomNumber);
    });
  }

  function freeBeds(room) {
    const used = room?.occupiedBeds || [];
    return [1, 2, 3, 4].filter((bed) => bed <= (room?.capacity || 4) && !used.includes(bed));
  }

  async function decide(id, decisionValue) {
    const d = decision[id] || {};
    await api.post(`/requests/${id}/decide`, {
      decision: decisionValue,
      assignRoom: d.assignRoom || undefined,
      bedNumber: d.bedNumber || undefined,
      adminNote: d.adminNote || '',
    });
    await load();
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Оюутны орох хүсэлтүүд</h2>
          <p className="text-sm text-gray-500">Эрэмбэ, бичиг баримт, хүссэн байр/давхрыг шалгаад сул өрөө, орыг онооно.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {[
            ['pending', 'Хүлээгдэж буй'],
            ['approved', 'Зөвшөөрсөн'],
            ['rejected', 'Татгалзсан'],
            ['all', 'Бүгд'],
          ].map(([key, label]) => (
            <button key={key} onClick={() => setFilter(key)} className={`px-3 py-2 rounded-xl text-sm border ${filter === key ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200'}`}>
              {label} ({counts[key] || 0})
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-gray-100 p-8 text-center text-gray-500">Уншиж байна...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-8 text-center text-gray-500">Хүсэлт байхгүй байна.</div>
      ) : (
        <div className="space-y-4">
          {filtered.map((request) => {
            const options = matchingRooms(request);
            const selectedRoom = rooms.find((room) => room._id === decision[request._id]?.assignRoom) || options[0];
            const beds = freeBeds(selectedRoom);
            const nextCount = Math.min((selectedRoom?.occupied || 0) + 1, selectedRoom?.capacity || 4);
            const fee = FEE[nextCount] || FEE[4];
            return (
              <article key={request._id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 flex flex-col lg:flex-row gap-4">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                    <Home size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge status={request.status} />
                      <span className="text-xs px-2 py-1 rounded-full bg-blue-50 text-blue-700">{typeText[request.type] || request.type}</span>
                      <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">Эрэмбэ: {request.priority?.score || 0}</span>
                    </div>
                    <h3 className="font-semibold text-gray-800 mt-2">{request.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{request.description || 'Тайлбар оруулаагүй.'}</p>
                    <p className="text-xs text-gray-400 mt-2">{request.user?.lastName} {request.user?.firstName} ({request.user?.loginName})</p>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm lg:min-w-[430px]">
                    <Info label="Байр" value={`${request.desiredBuilding || '-'}-р байр`} />
                    <Info label="Давхар" value={`${request.desiredFloor || '-'}-р давхар`} />
                    <Info label="Хүссэн өрөө" value={request.preferredRoom?.roomNumber ? `${request.preferredRoom.roomNumber} тоот` : '-'} />
                    <Info label="Хүссэн дүүргэлт" value={`${request.desiredOccupancy || 4} хүн`} />
                    <Info label="Төлбөр" value={request.paymentPlan === 'full' ? 'Шууд төлөх' : '2 хуваах'} />
                    <Info label="Хүйс" value={request.applicantInfo?.gender === 'female' ? 'Эмэгтэй' : request.applicantInfo?.gender === 'male' ? 'Эрэгтэй' : 'Бусад'} />
                    <Info label="Утас" value={request.applicantInfo?.phone || '-'} />
                    <Info label="Яаралтай хүн" value={request.applicantInfo?.emergencyName || '-'} />
                  </div>
                </div>

                {request.documents?.length > 0 && (
                  <div className="px-5 pb-4">
                    <div className="rounded-xl bg-gray-50 border border-gray-100 p-3">
                      <p className="text-sm font-medium text-gray-800 mb-2">Хавсаргасан бичиг баримт</p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        {request.documents.map((doc, index) => (
                          <a key={`${doc.docType}-${index}`} href={doc.dataUrl} download={doc.fileName} className="inline-flex items-center gap-2 rounded-lg bg-white border border-gray-200 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50">
                            <FileText size={15} />
                            <span className="truncate">{doc.fileName || doc.docType}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {request.status === 'pending' && (
                  <div className="px-5 pb-5">
                    <div className="rounded-xl bg-gray-50 border border-gray-100 p-4 space-y-3">
                      {request.type === 'application' ? (
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                          <label className="md:col-span-2">
                            <span className="text-sm text-gray-600">Хуваарилах өрөө</span>
                            <select className="input mt-1" value={decision[request._id]?.assignRoom || options[0]?._id || ''} onChange={(e) => setDecision({ ...decision, [request._id]: { ...decision[request._id], assignRoom: e.target.value } })}>
                              {options.length === 0 && <option value="">Тохирох сул өрөө алга</option>}
                              {options.map((room) => (
                                <option key={room._id} value={room._id}>
                                  {room.building}-р байр, {room.floor}-р давхар, {room.roomNumber} тоот ({room.occupied}/{room.capacity}) - {room.amenities?.slice(0, 3).join(', ')}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            <span className="text-sm text-gray-600">Орны дугаар</span>
                            <select className="input mt-1" value={decision[request._id]?.bedNumber || beds[0] || ''} onChange={(e) => setDecision({ ...decision, [request._id]: { ...decision[request._id], bedNumber: Number(e.target.value) } })}>
                              {beds.length === 0 && <option value="">Сул ор алга</option>}
                              {beds.map((bed) => <option key={bed} value={bed}>{bed}-р ор</option>)}
                            </select>
                          </label>
                          <div className="rounded-xl bg-white border border-gray-200 p-3">
                            <p className="text-xs text-gray-500">Оноосны дараах төлбөр</p>
                            <p className="font-semibold text-gray-800">{money(fee)}</p>
                            <p className="text-xs text-gray-400">{nextCount} хүнтэй өрөө болно</p>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-xl bg-white border border-gray-200 p-3 text-sm text-gray-600 whitespace-pre-line">
                          {request.description || 'Тайлбар оруулаагүй.'}
                        </div>
                      )}
                      <input className="input" placeholder="Багшийн тэмдэглэл" value={decision[request._id]?.adminNote || ''} onChange={(e) => setDecision({ ...decision, [request._id]: { ...decision[request._id], adminNote: e.target.value } })} />
                      <div className="flex justify-end gap-2">
                        <button className="px-4 py-2 rounded-xl bg-red-50 text-red-600 border border-red-100 hover:bg-red-100" onClick={() => decide(request._id, 'rejected')}>
                          Татгалзах
                        </button>
                        <button disabled={request.type === 'application' && options.length === 0} className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50" onClick={() => decide(request._id, 'approved')}>
                          Зөвшөөрөх
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Badge({ status }) {
  const cls = status === 'approved'
    ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
    : status === 'rejected'
      ? 'bg-rose-50 text-rose-700 border-rose-100'
      : 'bg-amber-50 text-amber-700 border-amber-100';
  const Icon = status === 'approved' ? CheckCircle2 : status === 'rejected' ? XCircle : Clock;
  return (
    <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full border ${cls}`}>
      <Icon size={12} />
      {statusText[status] || status}
    </span>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-lg bg-gray-50 border border-gray-100 p-3">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="font-medium text-gray-800 truncate">{value}</p>
    </div>
  );
}
