import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, BedDouble, CheckCircle2, Inbox, Users } from 'lucide-react';
import { api } from '../../api/client.js';

export default function TeacherDashboard() {
  const [stats, setStats] = useState(null);
  const [requests, setRequests] = useState([]);
  const [violations, setViolations] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/stats').then((r) => setStats(r.data.data)).catch(() => setStats(null)),
      api.get('/requests?status=pending').then((r) => setRequests(r.data.data || [])).catch(() => setRequests([])),
      api.get('/violations?status=open').then((r) => setViolations(r.data.data || [])).catch(() => setViolations([])),
    ]);
  }, []);

  const cards = [
    { icon: Inbox, label: 'Хүлээгдэж буй хүсэлт', value: stats?.pendingRequests ?? requests.length, to: '/teacher/requests', color: 'text-amber-600 bg-amber-50' },
    { icon: Users, label: 'Оршин суугчид', value: stats?.residents ?? 0, to: '/teacher/residents', color: 'text-emerald-600 bg-emerald-50' },
    { icon: BedDouble, label: 'Нийт өрөө', value: stats?.rooms ?? 230, to: '/teacher/rooms', color: 'text-blue-600 bg-blue-50' },
    { icon: AlertTriangle, label: 'Нээлттэй зөрчил', value: stats?.openViolations ?? violations.length, to: '/teacher/violations', color: 'text-rose-600 bg-rose-50' },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white p-6 md:p-8 overflow-hidden relative">
        <div className="relative z-10 max-w-2xl">
          <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center mb-4">
            <CheckCircle2 size={24} />
          </div>
          <h2 className="text-2xl md:text-3xl font-semibold">Байрны багшийн удирдлага</h2>
          <p className="text-blue-100 text-sm mt-2 leading-6">
            Оюутны орох хүсэлт, өрөөний дүүргэлт, хамтран суугчид, зөрчил сануулгыг нэг дороос хянаж шийдвэрлэнэ.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => (
          <Link key={card.label} to={card.to} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition">
            <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center mb-4`}>
              <card.icon size={19} />
            </div>
            <p className="text-sm text-gray-500">{card.label}</p>
            <p className="text-3xl font-semibold text-gray-800 mt-1">{card.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel title="Шийдвэрлэх хүсэлтүүд" to="/teacher/requests">
          {requests.slice(0, 5).map((item) => (
            <Row key={item._id} title={item.title} meta={`${item.user?.lastName || ''} ${item.user?.firstName || item.user?.loginName || ''}`} />
          ))}
          {!requests.length && <Empty text="Одоогоор хүлээгдэж буй хүсэлт алга." />}
        </Panel>
        <Panel title="Нээлттэй зөрчил" to="/teacher/violations">
          {violations.slice(0, 5).map((item) => (
            <Row key={item._id} title={item.description} meta={`${item.user?.lastName || ''} ${item.user?.firstName || item.user?.loginName || ''}`} danger />
          ))}
          {!violations.length && <Empty text="Нээлттэй зөрчил бүртгэгдээгүй байна." />}
        </Panel>
      </div>
    </div>
  );
}

function Panel({ title, to, children }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800">{title}</h3>
        <Link to={to} className="text-sm text-blue-600 hover:text-blue-700">Бүгдийг харах</Link>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Row({ title, meta, danger }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
      <p className={`font-medium truncate ${danger ? 'text-rose-700' : 'text-gray-800'}`}>{title}</p>
      <p className="text-xs text-gray-500 mt-1">{meta}</p>
    </div>
  );
}

function Empty({ text }) {
  return <div className="rounded-xl bg-gray-50 border border-gray-100 p-4 text-sm text-gray-500">{text}</div>;
}
