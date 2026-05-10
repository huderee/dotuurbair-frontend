import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';

const TYPES = [
  { v: 'scholarship', l: 'Тэтгэлэг' },
  { v: 'social', l: 'Нийгмийн' },
  { v: 'merit', l: 'Онц' },
  { v: 'staff', l: 'Ажилтан' },
  { v: 'other', l: 'Бусад' },
];

const initial = { user: '', type: 'scholarship', percent: 0, fixedAmount: 0, reason: '', validFrom: '', validTo: '' };

export default function AdminDiscounts() {
  const [list, setList] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(initial);

  async function load() {
    const [a, b] = await Promise.all([api.get('/discounts'), api.get('/users')]);
    setList(a.data.data || []);
    setUsers((b.data.data || []).filter((u) => u.role === 'student'));
  }
  useEffect(() => { load(); }, []);

  async function submit(e) {
    e.preventDefault();
    await api.post('/discounts', {
      ...form,
      percent: Number(form.percent) || 0,
      fixedAmount: Number(form.fixedAmount) || 0,
      validFrom: form.validFrom || undefined,
      validTo: form.validTo || undefined,
    });
    setForm(initial);
    load();
  }

  async function cancel(id) {
    if (!confirm('Хөнгөлөлтийг цуцлах уу?')) return;
    await api.post(`/discounts/${id}/cancel`);
    load();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-800">Хөнгөлөлт / Тэтгэлэг</h1>

      <form onSubmit={submit} className="card grid sm:grid-cols-6 gap-3">
        <div className="sm:col-span-2">
          <label className="label">Оюутан</label>
          <select className="input" required value={form.user} onChange={(e) => setForm({ ...form, user: e.target.value })}>
            <option value="">Сонгох...</option>
            {users.map((u) => <option key={u._id} value={u._id}>{u.lastName} {u.firstName} ({u.loginName})</option>)}
          </select>
        </div>
        <div>
          <label className="label">Төрөл</label>
          <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {TYPES.map((t) => <option key={t.v} value={t.v}>{t.l}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Хувь %</label>
          <input type="number" min="0" max="100" className="input" value={form.percent} onChange={(e) => setForm({ ...form, percent: e.target.value })} />
        </div>
        <div>
          <label className="label">Эсвэл ₮</label>
          <input type="number" min="0" className="input" value={form.fixedAmount} onChange={(e) => setForm({ ...form, fixedAmount: e.target.value })} />
        </div>
        <div>
          <label className="label">Эхлэх</label>
          <input type="date" className="input" value={form.validFrom} onChange={(e) => setForm({ ...form, validFrom: e.target.value })} />
        </div>
        <div className="sm:col-span-3">
          <label className="label">Шалтгаан</label>
          <input className="input" required value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Дуусах</label>
          <input type="date" className="input" value={form.validTo} onChange={(e) => setForm({ ...form, validTo: e.target.value })} />
        </div>
        <div className="sm:col-span-1 flex items-end">
          <button className="btn-primary w-full">Олгох</button>
        </div>
      </form>

      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-xs text-slate-500 border-b">
            <tr>
              <th className="text-left p-2">Оюутан</th>
              <th className="text-left p-2">Төрөл</th>
              <th className="text-left p-2">Хувь</th>
              <th className="text-left p-2">Тогтмол</th>
              <th className="text-left p-2">Шалтгаан</th>
              <th className="text-left p-2">Хугацаа</th>
              <th className="text-left p-2">Төлөв</th>
              <th className="text-left p-2"></th>
            </tr>
          </thead>
          <tbody>
            {list.map((d) => (
              <tr key={d._id} className="border-b last:border-0">
                <td className="p-2">{d.user?.lastName} {d.user?.firstName}</td>
                <td className="p-2">{TYPES.find((t) => t.v === d.type)?.l}</td>
                <td className="p-2">{d.percent ? `${d.percent}%` : '—'}</td>
                <td className="p-2">{d.fixedAmount ? `${d.fixedAmount.toLocaleString()}₮` : '—'}</td>
                <td className="p-2 max-w-xs truncate" title={d.reason}>{d.reason}</td>
                <td className="p-2 text-xs">
                  {d.validFrom?.slice(0, 10)} → {d.validTo?.slice(0, 10) || '∞'}
                </td>
                <td className="p-2">
                  <span className={`badge ${d.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {d.status}
                  </span>
                </td>
                <td className="p-2">
                  {d.status === 'active' && (
                    <button className="btn-secondary py-1 px-2 text-xs" onClick={() => cancel(d._id)}>Цуцлах</button>
                  )}
                </td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={8} className="p-4 text-center text-slate-500">Хөнгөлөлт алга</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
