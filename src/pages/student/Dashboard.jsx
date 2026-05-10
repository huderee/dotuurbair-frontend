import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bed,
  Bell,
  Calendar,
  CheckCircle,
  CreditCard,
  FileText,
  Home,
  ShieldCheck,
  TrendingUp,
  UserPlus,
} from 'lucide-react';
import { api } from '../../api/client.js';
import { useAuth } from '../../contexts/AuthContext.jsx';
import RequestModal from './RequestModal.jsx';
import { dateText, money } from './ui.jsx';

function fullName(user) {
  return [user?.lastName, user?.firstName].filter(Boolean).join(' ') || user?.loginName || 'оюутан';
}

export default function Dashboard() {
  const { user } = useAuth();
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [residency, setResidency] = useState(null);
  const [requests, setRequests] = useState([]);
  const [payments, setPayments] = useState([]);

  async function load() {
    await Promise.all([
      api.get('/residents/me').then((r) => setResidency(r.data.data)).catch(() => setResidency(null)),
      api.get('/requests').then((r) => setRequests(r.data.data || [])).catch(() => setRequests([])),
      api.get('/payments').then((r) => setPayments(r.data.data || [])).catch(() => setPayments([])),
    ]);
  }

  useEffect(() => { load(); }, []);

  const room = residency?.room;
  const unpaid = payments.filter((p) => p.status !== 'paid');
  const unpaidTotal = unpaid.reduce((sum, p) => sum + Math.max((p.amount || 0) - (p.paidAmount || 0), 0), 0);
  const pendingRequests = requests.filter((r) => r.status === 'pending').length;
  const latest = requests[0];
  const autumnPayment = payments.find((p) => p.period?.includes('Намрын') || p.period?.includes('Жилийн'));

  const checklist = [
    { label: 'Өрөөний хүсэлт илгээх', done: requests.some((r) => r.type === 'application') },
    { label: 'Бичиг баримтаа бүрэн хавсаргах', done: requests.some((r) => (r.documents?.length || 0) >= 3) },
    { label: 'Админаар батлуулах', done: requests.some((r) => r.status === 'approved') },
    { label: 'Намрын эхний төлбөр төлөх', done: autumnPayment?.status === 'paid' },
    { label: 'Гэрээ, дотоод журам баталгаажуулах', done: residency?.contract?.rulesAccepted || false },
  ];

  const stats = [
    {
      icon: Home,
      label: 'Өрөөний дугаар',
      value: room ? room.roomNumber : 'Одоогоор байхгүй',
      sub: room ? `${room.building} байр, ${room.floor || '-'}-р давхар${residency?.bedNumber ? `, ${residency.bedNumber}-р ор` : ''}` : 'Хүсэлт илгээгээрэй',
      bg: 'bg-blue-50',
      fg: 'text-blue-600',
    },
    {
      icon: CreditCard,
      label: 'Төлбөрийн үлдэгдэл',
      value: money(unpaidTotal),
      sub: unpaid.length ? `${unpaid.length} нэхэмжлэл хүлээгдэж байна` : 'Бүх төлбөр төлөгдсөн',
      bg: 'bg-orange-50',
      fg: 'text-orange-600',
    },
    {
      icon: Calendar,
      label: 'Оршин суух төлөв',
      value: residency?.status === 'living' ? 'Идэвхтэй' : residency?.status === 'pending_payment' ? 'Төлбөр хүлээгдэж байна' : 'Бүртгэлгүй',
      sub: residency?.checkInDate ? `Огноо: ${dateText(residency.checkInDate)}` : 'Өрөө хуваарилагдаагүй',
      bg: 'bg-green-50',
      fg: 'text-green-600',
    },
    {
      icon: CheckCircle,
      label: 'Хүсэлтийн төлөв',
      value: pendingRequests ? `${pendingRequests} хүлээгдэж буй` : 'Шинэ зүйлгүй',
      sub: latest ? `Сүүлд: ${dateText(latest.createdAt)}` : 'Хүсэлт байхгүй',
      bg: 'bg-purple-50',
      fg: 'text-purple-600',
    },
  ];

  const quickActions = [
    { icon: FileText, label: 'Хүсэлт гаргах', to: '/requests', color: 'text-blue-600 bg-blue-50' },
    { icon: CreditCard, label: 'Төлбөр төлөх', to: '/payments', color: 'text-green-600 bg-green-50' },
    { icon: UserPlus, label: 'Зочин бүртгүүлэх', to: '/visitors', color: 'text-purple-600 bg-purple-50' },
    { icon: AlertCircle, label: 'Зөрчил харах', to: '/violations', color: 'text-orange-600 bg-orange-50' },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="relative bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 rounded-2xl p-6 md:p-8 overflow-hidden">
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full" />
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="text-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <Bed size={26} />
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-white">Тавтай морил, {fullName(user)}!</h2>
                <p className="text-blue-100 text-sm">Дотуур байрны оюутны портал</p>
              </div>
            </div>
            <p className="text-blue-100 max-w-lg">
              Өрөөний хүсэлт, төлбөр, гэрээ, бичиг баримт болон зочны бүртгэлээ нэг дороос удирдаарай.
            </p>
          </div>
          <button onClick={() => setShowRequestForm(true)} className="inline-flex items-center gap-2 px-6 py-3 bg-white text-blue-600 rounded-xl hover:bg-blue-50 transition-colors whitespace-nowrap self-start md:self-auto">
            Өрөөний хүсэлт гаргах
            <ArrowRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
            <div className={`w-10 h-10 ${stat.bg} rounded-lg flex items-center justify-center mb-3`}>
              <stat.icon className={stat.fg} size={20} />
            </div>
            <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
            <p className="text-base font-semibold text-gray-800 mb-0.5">{stat.value}</p>
            <p className="text-xs text-gray-400">{stat.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="mb-4 text-gray-800 font-semibold">Түргэн үйлдэл</h3>
          <div className="space-y-2">
            {quickActions.map((action) => (
              <Link key={action.to} to={action.to} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors text-left">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${action.color}`}>
                  <action.icon size={16} />
                </div>
                <span className="text-sm text-gray-700">{action.label}</span>
                <ArrowRight size={14} className="ml-auto text-gray-400" />
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck size={18} className="text-blue-600" />
            <h3 className="text-gray-800 font-semibold">Бүртгэлийн checklist</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {checklist.map((item) => (
              <div key={item.label} className={`flex items-center gap-3 rounded-xl border p-3 ${item.done ? 'bg-green-50 border-green-100' : 'bg-gray-50 border-gray-100'}`}>
                <CheckCircle size={17} className={item.done ? 'text-green-600' : 'text-gray-300'} />
                <span className={`text-sm ${item.done ? 'text-green-800' : 'text-gray-600'}`}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={18} className="text-blue-600" />
          <h3 className="text-gray-800 font-semibold">Мэдээ зарлал</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h4 className="text-gray-800 font-medium">Дотуур байрны үйлчилгээ</h4>
              <span className="text-xs text-gray-400 whitespace-nowrap">{dateText(new Date())}</span>
            </div>
            <p className="text-sm text-gray-600">Хүсэлт болон төлбөрийн мэдээллээ тогтмол шалгана уу.</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
            <h4 className="text-gray-800 font-medium mb-2">Санамж</h4>
            <p className="text-sm text-gray-600">Намрын эхний төлбөр төлөгдсөний дараа өрөө бүрэн баталгаажна.</p>
          </div>
        </div>
      </div>

      {latest && (
        <div className="bg-blue-50 rounded-xl border border-blue-100 p-4 flex gap-3">
          <Bell size={17} className="text-blue-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-900">{latest.title}</p>
            <p className="text-xs text-blue-700 mt-1">{dateText(latest.createdAt)}</p>
          </div>
        </div>
      )}

      {showRequestForm && <RequestModal onClose={() => setShowRequestForm(false)} onCreated={load} />}
    </div>
  );
}
