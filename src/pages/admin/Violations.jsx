import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';

const TYPES = [
  { v: 'noise', l: 'Чимээ' },
  { v: 'cleanliness', l: 'Цэвэрлэгээ' },
  { v: 'damage', l: 'Эвдрэл' },
  { v: 'curfew', l: 'Цаг хэтрүүлсэн' },
  { v: 'smoking', l: 'Тамхи' },
  { v: 'alcohol', l: 'Согтууруулах' },
  { v: 'guest', l: 'Зочин' },
  { v: 'other', l: 'Бусад' },
];
const SEVERITIES = [
  { v: 'warning', l: 'Сануулга' },
  { v: 'minor', l: 'Бага' },
  { v: 'major', l: 'Их' },
  { v: 'critical', l: 'Маш хүнд' },
];

const initial = { user: '', type: 'other', severity: 'warning', description: '', fine: 0 };

export default function AdminViolations() {
  const [list, setList] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(initial);
  const [err, setErr] = useState('');

  async function load() {
    const [a, b] = await Promise.all([api.get('/violations'), api.get('/users')]);
    setList(a.data.data || []);
    setUsers((b.data.data || []).filter((u) => u.role === 'student'));
  }
  useEffect(() => { load(); }, []);

  async function submit(e) {
    e.preventDefault();
    setErr('');
    try {
      await api.post('/violations', { ...form, fine: Number(form.fine) || 0 });
      setForm(initial);
      load();
    } catch (e) { setErr(e.response?.data?.message || 'Алдаа'); }
  }

  async function resolve(id) {
    await api.post(`/violations/${id}/resolve`);
    load();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-800">Зөрчлийн бүртгэл</h1>

      <form onSubmit={submit} className="card grid sm:grid-cols-6 gap-3">
        <div className="sm:col-span-2">
          <label className="label">Оюутан</label>
          <select className="input" required value={form.user} onChange={(e) => setForm({ ...form, user: e.target.value })}>
            <option value="">Сонгох...</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.lastName} {u.firstName} ({u.loginName})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Төрөл</label>
          <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {TYPES.map((t) => <option key={t.v} value={t.v}>{t.l}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Хүнд хөнгөн</label>
          <select className="input" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
            {SEVERITIES.map((t) => <option key={t.v} value={t.v}>{t.l}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Торгууль (₮)</label>
          <input type="number" className="input" value={form.fine} onChange={(e) => setForm({ ...form, fine: e.target.value })} />
        </div>
        <div className="sm:col-span-6">
          <label className="label">Тайлбар</label>
          <textarea className="input" rows={2} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        {err && <div className="sm:col-span-6 text-sm text-rose-600">{err}</div>}
        <div className="sm:col-span-6 flex justify-end">
          <button className="btn-primary">Зөрчил бүртгэх</button>
        </div>
      </form>

      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-xs text-slate-500 border-b">
            <tr>
              <th className="text-left p-2">Оюутан</th>
              <th className="text-left p-2">Төрөл</th>
              <th className="text-left p-2">Зэрэг</th>
              <th className="text-left p-2">Тайлбар</th>
              <th className="text-left p-2">Торгууль</th>
              <th className="text-left p-2">Төлөв</th>
              <th className="text-left p-2"></th>
            </tr>
          </thead>
          <tbody>
            {list.map((v) => (
              <tr key={v._id} className="border-b last:border-0">
                <td className="p-2">{v.user?.lastName} {v.user?.firstName}</td>
                <td className="p-2">{TYPES.find((t) => t.v === v.type)?.l || v.type}</td>
                <td className="p-2">{SEVERITIES.find((t) => t.v === v.severity)?.l || v.severity}</td>
                <td className="p-2 max-w-xs truncate" title={v.description}>{v.description}</td>
                <td className="p-2">
                  {v.fine ? (
                    <>
                      {v.fine.toLocaleString()}₮
                      <span className={`ml-2 badge ${v.fineStatus === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                        {v.fineStatus}
                      </span>
                    </>
                  ) : '—'}
                </td>
                <td className="p-2">
                  <span className={`badge ${v.status === 'open' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {v.status === 'open' ? 'нээлттэй' : 'шийдвэрлэгдсэн'}
                  </span>
                </td>
                <td className="p-2">
                  {v.status === 'open' && (
                    <button className="btn-secondary py-1 px-2 text-xs" onClick={() => resolve(v._id)}>
                      Шийдвэрлэх
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {!list.length && (
              <tr><td colSpan={7} className="p-4 text-center text-slate-500">Зөрчил алга</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
