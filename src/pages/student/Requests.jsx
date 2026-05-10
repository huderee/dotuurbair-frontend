import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle, ChevronRight, Clock, CreditCard, FileText, Plus, RotateCcw, XCircle } from 'lucide-react';
import { api } from '../../api/client.js';
import RequestModal from './RequestModal.jsx';
import { dateText, EmptyState, money } from './ui.jsx';

const statusConfig = {
  approved: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50 border-green-200', dot: 'bg-green-500' },
  pending: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200', dot: 'bg-amber-500' },
  rejected: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50 border-red-200', dot: 'bg-red-500' },
  cancelled: { icon: XCircle, color: 'text-gray-600', bg: 'bg-gray-50 border-gray-200', dot: 'bg-gray-400' },
};
const feeByOccupancy = { 1: 1000000, 2: 600000, 3: 500000, 4: 400000 };

function statusLabel(status) {
  if (status === 'approved') return 'Багш зөвшөөрсөн';
  if (status === 'rejected') return 'Татгалзсан';
  if (status === 'cancelled') return 'Цуцлагдсан';
  return 'Багш шалгаж байна';
}

function typeLabel(type) {
  if (type === 'application') return 'Дотуур байранд орох';
  if (type === 'leave') return 'Чөлөө авах';
  if (type === 'maintenance') return 'Засвар үйлчилгээ';
  if (type === 'room_change') return 'Өрөө солих';
  return 'Бусад';
}

export default function Requests() {
  const location = useLocation();
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [requests, setRequests] = useState([]);
  const [payments, setPayments] = useState([]);
  const [residency, setResidency] = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const [requestRes, paymentRes, residentRes] = await Promise.all([
        api.get('/requests'),
        api.get('/payments').catch(() => ({ data: { data: [] } })),
        api.get('/residents/me').catch(() => ({ data: { data: null } })),
      ]);
      const items = requestRes.data.data || [];
      setRequests(items);
      setPayments(paymentRes.data.data || []);
      setResidency(residentRes.data.data || null);
      setSelected(items[0]?._id || null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (new URLSearchParams(location.search).get('new') === '1') setShowForm(true);
  }, [location.search]);

  async function cancel(id) {
    await api.post(`/requests/${id}/cancel`);
    await load();
  }

  const applicationRequests = requests.filter((item) => item.type === 'application');
  const latestApplication = applicationRequests[0];
  const entryPaid = residency?.status === 'living' || payments.some((p) => p.kind === 'rent' && p.status === 'paid');
  const canCreateAgain = !applicationRequests.some((item) => ['pending', 'approved'].includes(item.status)) && residency?.status !== 'living';

  const flow = useMemo(() => {
    const approved = latestApplication?.status === 'approved';
    const rejected = latestApplication?.status === 'rejected';
    return [
      { label: '1. Оюутан мэдээллээ бөглөж хүсэлт илгээсэн', done: Boolean(latestApplication), date: latestApplication?.createdAt },
      { label: rejected ? '2. Багш татгалзсан' : approved ? '2. Багш өрөө, орыг зөвшөөрсөн' : '2. Багш өрөө боломжтой эсэхийг шалгаж байна', done: Boolean(latestApplication) && latestApplication.status !== 'pending', date: latestApplication?.decidedAt },
      { label: '3. Төлбөрөө төлж өрөөгөө баталгаажуулна', done: entryPaid, date: payments.find((p) => p.status === 'paid')?.paidAt },
    ];
  }, [entryPaid, latestApplication, payments]);

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-1">Хүсэлт</h2>
          <p className="text-sm text-gray-500">Өрөөний хүсэлт багшаар шалгагдаж, зөвшөөрөгдсөний дараа төлбөр төлж баталгаажна.</p>
        </div>
        <button onClick={() => setShowForm(true)} disabled={!canCreateAgain} className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-sm disabled:opacity-50">
          <Plus size={16} />
          Шинэ өрөөний хүсэлт
        </button>
      </div>

      {latestApplication && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <h3 className="text-gray-800 font-semibold">Өрөө баталгаажих явц</h3>
            {latestApplication.status === 'approved' && !entryPaid && (
              <Link to="/payments" className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-600 text-white text-sm hover:bg-blue-700">
                <CreditCard size={15} /> Төлбөр төлөх
              </Link>
            )}
            {latestApplication.status === 'rejected' && (
              <button onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-600 text-white text-sm hover:bg-blue-700">
                <RotateCcw size={15} /> Өөр өрөө сонгох
              </button>
            )}
          </div>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
            <div className="space-y-6 pl-12">
              {flow.map((step, i) => (
                <div key={step.label} className="relative">
                  <div className={`absolute -left-8 w-4 h-4 rounded-full border-2 ${step.done ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-300'}`} />
                  <div className="flex items-center justify-between gap-3">
                    <p className={`text-sm ${step.done ? 'text-gray-800' : 'text-gray-400'}`}>{step.label}</p>
                    <span className="text-xs text-gray-400">{dateText(step.date)}</span>
                  </div>
                  {step.done && <div className="w-4 h-0.5 bg-blue-600 absolute -left-6 top-2" />}
                </div>
              ))}
            </div>
          </div>
          {latestApplication.status === 'rejected' && (
            <div className="mt-4 rounded-xl bg-red-50 border border-red-100 p-3 text-sm text-red-700">
              {latestApplication.adminNote || 'Энэ өрөөнд боломжгүй байна. Боломжтой өөр өрөө сонгоод дахин хүсэлт илгээж болно.'}
            </div>
          )}
        </div>
      )}

      {loading ? (
        <EmptyState icon={Clock} title="Уншиж байна..." />
      ) : requests.length === 0 ? (
        <EmptyState icon={FileText} title="Хүсэлт байхгүй" text="Шинэ өрөөний хүсэлт товчоор өрөө сонгон илгээнэ үү." />
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h3 className="text-gray-800 font-semibold">Хүсэлтийн түүх</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {requests.map((request) => {
              const cfg = statusConfig[request.status] || statusConfig.pending;
              const StatusIcon = cfg.icon;
              const isSelected = selected === request._id;
              return (
                <div key={request._id}>
                  <button onClick={() => setSelected(isSelected ? null : request._id)} className="w-full flex items-center gap-4 p-5 hover:bg-gray-50 transition-colors text-left">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${cfg.bg}`}>
                      <StatusIcon size={18} className={cfg.color} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium text-gray-800">{request.title}</p>
                        <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                          {statusLabel(request.status)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{typeLabel(request.type)} · {dateText(request.createdAt)}</p>
                    </div>
                    <ChevronRight size={16} className={`text-gray-400 transition-transform ${isSelected ? 'rotate-90' : ''}`} />
                  </button>
                  {isSelected && (
                    <div className="px-5 pb-4 ml-14">
                      {request.type === 'application' && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
                          <Mini label="Байр" value={`${request.desiredBuilding || '-'}-р байр`} />
                          <Mini label="Давхар" value={`${request.desiredFloor || '-'}-р давхар`} />
                          <Mini label="Хүссэн өрөө" value={request.preferredRoom?.roomNumber ? `${request.preferredRoom.roomNumber} тоот` : '-'} />
                          <Mini label="Дүүргэлт" value={`${request.desiredOccupancy || 4} хүн`} />
                          <Mini label="Төлбөр" value={money(feeByOccupancy[request.desiredOccupancy || 4])} />
                          <Mini label="Эрэмбийн оноо" value={`${request.priority?.score || 0}`} />
                          <Mini label="Явц" value={request.status === 'approved' ? 'Төлбөр хүлээгдэнэ' : statusLabel(request.status)} />
                          <Mini label="Төлөх хэлбэр" value={request.paymentPlan === 'full' ? 'Бүтэн' : '2 хуваах'} />
                        </div>
                      )}
                      <div className={`p-3 rounded-lg border text-sm ${cfg.bg} ${cfg.color} whitespace-pre-line`}>
                        {request.adminNote || request.description || 'Нэмэлт тэмдэглэл байхгүй.'}
                      </div>
                      {request.status === 'approved' && request.type === 'application' && !entryPaid && (
                        <Link to="/payments" className="mt-3 inline-flex items-center gap-2 text-sm text-blue-600 hover:underline">
                          <CreditCard size={15} /> Төлбөрөө төлж өрөөгөө баталгаажуулах
                        </Link>
                      )}
                      {request.status === 'pending' && (
                        <button onClick={() => cancel(request._id)} className="mt-3 text-sm text-red-600 hover:underline">
                          Хүсэлт цуцлах
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Нийт хүсэлт', value: requests.length, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Зөвшөөрсөн', value: requests.filter((r) => r.status === 'approved').length, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Татгалзсан', value: requests.filter((r) => r.status === 'rejected').length, color: 'text-red-600', bg: 'bg-red-50' },
        ].map((item) => (
          <div key={item.label} className={`${item.bg} rounded-xl p-5 flex items-center gap-4`}>
            <div>
              <p className="text-xs text-gray-600">{item.label}</p>
              <p className={`text-2xl font-semibold ${item.color}`}>{item.value}</p>
            </div>
            <FileText size={28} className={`${item.color} opacity-30 ml-auto`} />
          </div>
        ))}
      </div>

      {showForm && <RequestModal onClose={() => setShowForm(false)} onCreated={load} />}
    </div>
  );
}

function Mini({ label, value }) {
  return (
    <div className="rounded-lg bg-gray-50 border border-gray-100 p-2">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-medium text-gray-800">{value}</p>
    </div>
  );
}
