import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, DoorOpen, Home, XCircle } from 'lucide-react';
import { api } from '../../api/client.js';

const STATUS = {
  pending: { label: 'Хүлээгдэж буй', cls: 'bg-amber-50 text-amber-700 border-amber-100', icon: Clock },
  approved: { label: 'Зөвшөөрсөн', cls: 'bg-green-50 text-green-700 border-green-100', icon: CheckCircle2 },
  rejected: { label: 'Татгалзсан', cls: 'bg-red-50 text-red-700 border-red-100', icon: XCircle },
  cancelled: { label: 'Цуцлагдсан', cls: 'bg-gray-50 text-gray-600 border-gray-100', icon: XCircle },
};

const TYPE = {
  application: 'Дотуур байранд орох',
  room_change: 'Өрөө солих',
  maintenance: 'Засвар үйлчилгээ',
  leave: 'Гарах хүсэлт',
  other: 'Бусад',
};

const FEE = { 1: 1000000, 2: 600000, 3: 500000, 4: 400000 };

function money(value) {
  return `${Number(value || 0).toLocaleString()}₮`;
}

function dateText(value) {
  return value ? new Date(value).toLocaleDateString('mn-MN') : '-';
}

export default function AdminRequests() {
  const [list, setList] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [decision, setDecision] = useState({});
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const [requestsRes, roomsRes] = await Promise.all([
        api.get('/requests'),
        api.get('/rooms?hasSpace=true'),
      ]);
      setList(requestsRes.data.data || []);
      setRooms(roomsRes.data.data || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = (filter === 'all' ? list : list.filter((item) => item.status === filter))
    .slice()
    .sort((a, b) => (b.priority?.score || 0) - (a.priority?.score || 0));
  const counts = useMemo(() => {
    return ['pending', 'approved', 'rejected', 'cancelled'].reduce((acc, key) => {
      acc[key] = list.filter((item) => item.status === key).length;
      return acc;
    }, { all: list.length });
  }, [list]);

  function matchingRooms(request) {
    return rooms.filter((room) => {
      if (request.type !== 'application') return true;
      if (request.desiredBuilding && room.building !== request.desiredBuilding) return false;
      if (request.desiredFloor && room.floor !== request.desiredFloor) return false;
      if (room.gender !== 'mixed' && request.applicantInfo?.gender && room.gender !== request.applicantInfo.gender) return false;
      return room.occupied < room.capacity && room.status !== 'maintenance';
    });
  }

  function freeBeds(room) {
    const used = room?.occupiedBeds || [];
    return [1, 2, 3, 4].filter((bed) => bed <= (room?.capacity || 4) && !used.includes(bed));
  }

  function nextOccupancy(room) {
    return Math.min((room?.occupied || 0) + 1, room?.capacity || 4);
  }

  async function decide(id, status) {
    const d = decision[id] || {};
    await api.post(`/requests/${id}/decide`, {
      decision: status,
      adminNote: d.adminNote || '',
      assignRoom: d.assignRoom || undefined,
      bedNumber: d.bedNumber || undefined,
    });
    await load();
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Хүсэлтүүд</h1>
          <p className="text-sm text-gray-500">Оюутны ирүүлсэн хүсэлтийг шалгаж, өрөө хуваарилна.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {[
            ['pending', 'Хүлээгдэж буй'],
            ['approved', 'Зөвшөөрсөн'],
            ['rejected', 'Татгалзсан'],
            ['all', 'Бүгд'],
          ].map(([key, label]) => (
            <button key={key} onClick={() => setFilter(key)} className={`px-3 py-2 rounded-xl text-sm border ${filter === key ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200'}`}>
              {label} <span className="opacity-70">({counts[key] || 0})</span>
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center text-gray-500">Уншиж байна...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center text-gray-500">Хүсэлт байхгүй байна.</div>
      ) : (
        <div className="space-y-4">
          {filtered.map((request) => {
            const status = STATUS[request.status] || STATUS.pending;
            const StatusIcon = status.icon;
            const options = matchingRooms(request);
            const selectedRoom = rooms.find((room) => room._id === decision[request._id]?.assignRoom) || options[0];
            const occupancy = nextOccupancy(selectedRoom);
            const fee = FEE[occupancy] || FEE[4];
            const beds = freeBeds(selectedRoom);

            return (
              <div key={request._id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 flex flex-col lg:flex-row lg:items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <Home className="text-blue-600" size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${status.cls}`}>
                        <StatusIcon size={12} />
                        {status.label}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{TYPE[request.type] || request.type}</span>
                    </div>
                    <h3 className="font-semibold text-gray-800">{request.title}</h3>
                    {request.description && <p className="text-sm text-gray-600 mt-1">{request.description}</p>}
                    <p className="text-xs text-gray-400 mt-2">
                      {request.user?.lastName} {request.user?.firstName} · {request.user?.loginName} · {dateText(request.createdAt)}
                    </p>
                  </div>
                  {request.type === 'application' && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm lg:min-w-[420px]">
                      <Info label="Байр" value={`${request.desiredBuilding || '-'}-р байр`} />
                      <Info label="Давхар" value={`${request.desiredFloor || '-'}-р давхар`} />
                      <Info label="Хүссэн дүүргэлт" value={`${request.desiredOccupancy || 4} хүн`} />
                      <Info label="Төлбөр" value={request.paymentPlan === 'full' ? 'Бүтэн' : '2 хуваах'} />
                      <Info label="Эрэмбийн оноо" value={`${request.priority?.score || 0}`} />
                      <Info label="Баримт" value={`${request.documents?.length || 0} файл`} />
                      <Info label="Хүйс" value={request.applicantInfo?.gender === 'female' ? 'Эмэгтэй' : request.applicantInfo?.gender === 'male' ? 'Эрэгтэй' : 'Бусад'} />
                      <Info label="Яаралтай утас" value={request.applicantInfo?.emergencyPhone || '-'} />
                    </div>
                  )}
                </div>

                {request.type === 'application' && (
                  <div className="px-5 pb-4">
                    <div className="rounded-xl bg-gray-50 border border-gray-100 p-3">
                      <p className="text-sm font-medium text-gray-800 mb-2">Эрэмбийн шалгуур</p>
                      <div className="flex flex-wrap gap-2 text-xs">
                        {request.priority?.isRural && <Badge>Орон нутаг</Badge>}
                        {request.priority?.year && <Badge>{request.priority.year}-р курс</Badge>}
                        {request.priority?.hasDisability && <Badge>Хөгжлийн бэрхшээлтэй</Badge>}
                        {request.priority?.isOrphan && <Badge>Бүтэн өнчин</Badge>}
                        {request.priority?.hasSiblingInUniversity && <Badge>Ах/дүү суралцдаг</Badge>}
                        {!request.priority?.score && <span className="text-gray-400">Нэмэлт шалгуур алга.</span>}
                      </div>
                      {request.documents?.length > 0 && (
                        <div className="mt-3">
                          <p className="text-sm font-medium text-gray-800 mb-2">Хавсаргасан баримт</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {request.documents.map((doc, index) => (
                              <a key={`${doc.docType}-${index}`} href={doc.dataUrl} download={doc.fileName} className="rounded-lg bg-white border border-gray-200 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50">
                                {doc.fileName || doc.docType}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {request.status === 'pending' && (
                  <div className="px-5 pb-5">
                    <div className="rounded-xl bg-gray-50 border border-gray-100 p-4 space-y-3">
                      {request.type === 'application' && (
                        <>
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                            <label className="md:col-span-2">
                              <span className="text-sm text-gray-600">Хуваарилах өрөө</span>
                              <select
                                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-blue-500 bg-white"
                                value={decision[request._id]?.assignRoom || options[0]?._id || ''}
                                onChange={(e) => setDecision({ ...decision, [request._id]: { ...decision[request._id], assignRoom: e.target.value } })}
                              >
                                {options.length === 0 && <option value="">Тохирох өрөө алга</option>}
                                {options.map((room) => {
                                  const occ = nextOccupancy(room);
                                  return (
                                    <option key={room._id} value={room._id}>
                                      {room.building}-р байр · {room.floor}-р давхар · {room.roomNumber} тоот ({room.occupied}/{room.capacity}) → {occ} хүн, {money(FEE[occ])}
                                    </option>
                                  );
                                })}
                              </select>
                            </label>
                            <label>
                              <span className="text-sm text-gray-600">Ор</span>
                              <select
                                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-blue-500 bg-white"
                                value={decision[request._id]?.bedNumber || beds[0] || ''}
                                onChange={(e) => setDecision({ ...decision, [request._id]: { ...decision[request._id], bedNumber: Number(e.target.value) } })}
                              >
                                {beds.length === 0 && <option value="">Сул ор алга</option>}
                                {beds.map((bed) => <option key={bed} value={bed}>{bed}-р ор</option>)}
                              </select>
                            </label>
                            <div className="rounded-xl bg-white border border-gray-200 p-3">
                              <p className="text-xs text-gray-500">Баталсны дараах төлбөр</p>
                              <p className="font-semibold text-gray-800">{money(fee)}</p>
                              <p className="text-xs text-gray-400">{occupancy} хүнтэй өрөө болно</p>
                            </div>
                          </div>
                          <p className="text-xs text-gray-500">
                            Зөвшөөрөх үед гэрээ, оршин суугчийн бүртгэл, намар/хаврын төлбөрийн нэхэмжлэл автоматаар үүснэ.
                          </p>
                        </>
                      )}

                      <input
                        className="w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-blue-500 bg-white"
                        placeholder="Админы тэмдэглэл"
                        value={decision[request._id]?.adminNote || ''}
                        onChange={(e) => setDecision({ ...decision, [request._id]: { ...decision[request._id], adminNote: e.target.value } })}
                      />

                      <div className="flex justify-end gap-2">
                        <button className="px-4 py-2 rounded-xl bg-red-50 text-red-600 border border-red-100 hover:bg-red-100" onClick={() => decide(request._id, 'rejected')}>
                          Татгалзах
                        </button>
                        <button
                          className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                          disabled={request.type === 'application' && options.length === 0}
                          onClick={() => decide(request._id, 'approved')}
                        >
                          Зөвшөөрөх
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {request.adminNote && request.status !== 'pending' && (
                  <div className="px-5 pb-5">
                    <div className="rounded-lg bg-gray-50 border border-gray-100 px-3 py-2 text-sm text-gray-600">
                      Тэмдэглэл: {request.adminNote}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-lg bg-gray-50 border border-gray-100 p-3">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="font-medium text-gray-800">{value}</p>
    </div>
  );
}

function Badge({ children }) {
  return (
    <span className="rounded-full bg-blue-50 text-blue-700 border border-blue-100 px-2 py-1">
      {children}
    </span>
  );
}
