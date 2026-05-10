import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BadgePercent,
  BedDouble,
  CreditCard,
  Inbox,
  Users,
  UserPlus,
} from 'lucide-react';
import { api } from '../../api/client.js';

function money(value) {
  return `${Number(value || 0).toLocaleString()}₮`;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/stats')
      .then((res) => setStats(res.data.data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { icon: BedDouble, label: 'Нийт өрөө', value: stats?.rooms || 0, sub: `${stats?.occupied || 0}/${stats?.capacity || 0} дүүргэлт`, to: '/admin/rooms', bg: 'bg-blue-50', fg: 'text-blue-600' },
    { icon: Users, label: 'Оршин суугч', value: stats?.residents || 0, sub: 'Идэвхтэй бүртгэл', to: '/admin/residents', bg: 'bg-green-50', fg: 'text-green-600' },
    { icon: Inbox, label: 'Хүлээгдэж буй хүсэлт', value: stats?.pendingRequests || 0, sub: 'Шийдвэрлэх шаардлагатай', to: '/admin/requests', bg: 'bg-amber-50', fg: 'text-amber-600' },
    { icon: CreditCard, label: 'Төлбөрийн үлдэгдэл', value: money(stats?.unpaidTotal), sub: `${stats?.overduePayments || 0} хугацаа хэтэрсэн`, to: '/admin/payments', bg: 'bg-red-50', fg: 'text-red-600' },
  ];

  const actions = [
    { icon: BedDouble, label: 'Өрөө удирдах', to: '/admin/rooms', color: 'text-blue-600 bg-blue-50' },
    { icon: Inbox, label: 'Хүсэлт шийдвэрлэх', to: '/admin/requests', color: 'text-amber-600 bg-amber-50' },
    { icon: UserPlus, label: 'Зочин бүртгэл', to: '/admin/visitors', color: 'text-purple-600 bg-purple-50' },
    { icon: BadgePercent, label: 'Хөнгөлөлт', to: '/admin/discounts', color: 'text-green-600 bg-green-50' },
    { icon: AlertTriangle, label: 'Зөрчил', to: '/admin/violations', color: 'text-red-600 bg-red-50' },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="relative bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 rounded-2xl p-6 md:p-8 overflow-hidden text-white">
        <div className="absolute -top-12 -right-12 w-56 h-56 bg-white/10 rounded-full" />
        <div className="relative">
          <p className="text-blue-100 text-sm mb-2">Админ самбар</p>
          <h2 className="text-3xl font-semibold">Дотуур байрны удирдлага</h2>
          <p className="text-blue-100 max-w-2xl mt-3">
            Өрөө, хүсэлт, төлбөр, оршин суугч болон зочны бүртгэлээ нэг дороос хянаж удирдана.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center text-gray-500">Статистик уншиж байна...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {cards.map((card) => (
            <Link key={card.label} to={card.to} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
              <div className={`w-10 h-10 ${card.bg} rounded-lg flex items-center justify-center mb-3`}>
                <card.icon className={card.fg} size={20} />
              </div>
              <p className="text-xs text-gray-500 mb-1">{card.label}</p>
              <p className="text-xl font-semibold text-gray-800">{card.value}</p>
              <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
            </Link>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Түргэн үйлдэл</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {actions.map((action) => (
              <Link key={action.to} to={action.to} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 border border-gray-100">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${action.color}`}>
                  <action.icon size={17} />
                </div>
                <span className="text-sm font-medium text-gray-700">{action.label}</span>
                <ArrowRight size={14} className="ml-auto text-gray-400" />
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-blue-50 rounded-xl border border-blue-100 p-5">
          <h3 className="font-semibold text-blue-900 mb-2">Өнөөдрийн анхаарах зүйл</h3>
          <p className="text-sm text-blue-800">
            Хүлээгдэж буй хүсэлт, хугацаа хэтэрсэн төлбөр, нээлттэй зөрчлийг өдөр бүр шалгана уу.
          </p>
          <div className="mt-4 space-y-2 text-sm text-blue-900">
            <p>Зөрчил: {stats?.openViolations || 0}</p>
            <p>Идэвхтэй зочин: {stats?.activeVisitors || 0}</p>
            <p>Идэвхтэй хөнгөлөлт: {stats?.activeDiscounts || 0}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
