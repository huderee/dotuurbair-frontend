import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Send } from 'lucide-react';
import { api } from '../../api/client.js';

const types = [
  ['noise', 'Чимээ шуугиан'],
  ['cleanliness', 'Цэвэрлэгээ'],
  ['damage', 'Эвдрэл гэмтэл'],
  ['curfew', 'Цаг хэтрүүлсэн'],
  ['smoking', 'Тамхи'],
  ['alcohol', 'Согтууруулах ундаа'],
  ['guest', 'Зочны журам'],
  ['other', 'Бусад'],
];

const severities = [
  ['warning', 'Сануулга'],
  ['minor', 'Хөнгөн'],
  ['major', 'Ноцтой'],
  ['critical', 'Маш ноцтой'],
];

const initial = { user: '', type: 'other', severity: 'warning', description: '', warningMessage: '', actionRequired: '', fine: 0 };

export default function TeacherViolations() {
  const [list, setList] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');

  async function load() {
    const [a, b] = await Promise.all([api.get('/violations'), api.get('/users?role=student')]);
    setList(a.data.data || []);
    setUsers(b.data.data || []);
  }

  useEffect(() => { load(); }, []);

  const openCount = useMemo(() => list.filter((item) => item.status === 'open').length, [list]);

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/violations', { ...form, fine: Number(form.fine) || 0 });
      setForm(initial);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Зөрчил бүртгэхэд алдаа гарлаа.');
    }
  }

  async function resolve(id) {
    await api.post(`/violations/${id}/resolve`);
    await load();
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Stat label="Нийт бүртгэл" value={list.length} />
        <Stat label="Нээлттэй" value={openCount} danger />
        <Stat label="Шийдвэрлэсэн" value={list.length - openCount} success />
      </div>

      <form onSubmit={submit} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
        <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertTriangle size={18} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">Зөрчил эсвэл сануулга илгээх</h3>
            <p className="text-xs text-gray-500">Оюутанд харагдах сануулга, шаардлагатай арга хэмжээг тодорхой бичнэ.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <label className="md:col-span-2">
            <span className="label">Оюутан</span>
            <select className="input" required value={form.user} onChange={(e) => setForm({ ...form, user: e.target.value })}>
              <option value="">Сонгох...</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>{user.lastName} {user.firstName} ({user.loginName})</option>
              ))}
            </select>
          </label>
          <label>
            <span className="label">Төрөл</span>
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {types.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label>
            <span className="label">Зэрэг</span>
            <select className="input" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
              {severities.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <label className="md:col-span-2">
            <span className="label">Зөрчлийн тайлбар</span>
            <textarea className="input" required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Юу болсон, хэзээ, хаана..." />
          </label>
          <label>
            <span className="label">Торгууль</span>
            <input type="number" min="0" className="input" value={form.fine} onChange={(e) => setForm({ ...form, fine: e.target.value })} />
          </label>
          <label className="md:col-span-2">
            <span className="label">Оюутанд очих сануулга</span>
            <textarea className="input" rows={2} value={form.warningMessage} onChange={(e) => setForm({ ...form, warningMessage: e.target.value })} placeholder="Дахин давтахгүй байх, журам мөрдөх тухай..." />
          </label>
          <label>
            <span className="label">Шаардлагатай арга хэмжээ</span>
            <input className="input" value={form.actionRequired} onChange={(e) => setForm({ ...form, actionRequired: e.target.value })} placeholder="Жишээ: 24 цагт тайлбар өгөх" />
          </label>
        </div>

        {error && <div className="rounded-lg bg-rose-50 text-rose-700 border border-rose-100 p-3 text-sm">{error}</div>}
        <div className="flex justify-end">
          <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700">
            <Send size={16} /> Илгээх
          </button>
        </div>
      </form>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="text-xs text-gray-500 border-b bg-gray-50">
              <tr>
                <th className="text-left p-3">Оюутан</th>
                <th className="text-left p-3">Зөрчил</th>
                <th className="text-left p-3">Сануулга</th>
                <th className="text-left p-3">Торгууль</th>
                <th className="text-left p-3">Төлөв</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {list.map((item) => (
                <tr key={item._id} className="border-b last:border-0 align-top">
                  <td className="p-3">{item.user?.lastName} {item.user?.firstName}<div className="text-xs text-gray-500">{item.user?.loginName}</div></td>
                  <td className="p-3 max-w-sm">
                    <p className="font-medium text-gray-800">{types.find(([v]) => v === item.type)?.[1] || item.type}</p>
                    <p className="text-gray-600">{item.description}</p>
                  </td>
                  <td className="p-3 max-w-sm text-gray-600">{item.warningMessage || '-'}</td>
                  <td className="p-3">{item.fine ? `${Number(item.fine).toLocaleString()}₮` : '-'}</td>
                  <td className="p-3"><Status value={item.status} /></td>
                  <td className="p-3 text-right">
                    {item.status === 'open' && (
                      <button onClick={() => resolve(item._id)} className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700">
                        <CheckCircle2 size={15} /> Хаах
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {!list.length && <tr><td colSpan={6} className="p-8 text-center text-gray-500">Зөрчил бүртгэгдээгүй байна.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, danger, success }) {
  const cls = danger ? 'text-rose-600 bg-rose-50' : success ? 'text-emerald-600 bg-emerald-50' : 'text-blue-600 bg-blue-50';
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
      <div className={`w-10 h-10 rounded-xl ${cls} flex items-center justify-center mb-3`}>
        <AlertTriangle size={18} />
      </div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-semibold text-gray-800">{value}</p>
    </div>
  );
}

function Status({ value }) {
  const cls = value === 'open' ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700';
  return <span className={`rounded-full px-2 py-1 text-xs ${cls}`}>{value === 'open' ? 'Нээлттэй' : 'Шийдвэрлэсэн'}</span>;
}
