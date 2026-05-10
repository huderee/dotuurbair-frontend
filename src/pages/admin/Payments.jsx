import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';

const STATUS_BADGE = {
  unpaid: 'bg-rose-100 text-rose-700',
  partial: 'bg-amber-100 text-amber-700',
  paid: 'bg-emerald-100 text-emerald-700',
  overdue: 'bg-rose-200 text-rose-800',
};

const empty = { user: '', period: '', amount: 0, dueDate: '', method: 'bank' };

export default function AdminPayments() {
  const [list, setList] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(empty);

  async function load() {
    const [a, b] = await Promise.all([api.get('/payments'), api.get('/users?role=student')]);
    setList(a.data.data || []);
    setUsers(b.data.data || []);
  }
  useEffect(() => { load(); }, []);

  async function submit(e) {
    e.preventDefault();
    await api.post('/payments', form);
    setForm(empty);
    load();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-800">Төлбөр</h1>

      <form onSubmit={submit} className="card grid sm:grid-cols-5 gap-3">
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
          <label className="label">Хугацаа</label>
          <input className="input" placeholder="2026-01" required value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} />
        </div>
        <div>
          <label className="label">Дүн</label>
          <input type="number" className="input" required value={form.amount} onChange={(e) => setForm({ ...form, amount: +e.target.value })} />
        </div>
        <div>
          <label className="label">Эцсийн огноо</label>
          <input type="date" className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
        </div>
        <div className="sm:col-span-5 flex justify-end">
          <button className="btn-primary">Нэхэмжлэх үүсгэх</button>
        </div>
      </form>

      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-xs text-slate-500 border-b">
            <tr>
              <th className="text-left p-2">Оюутан</th>
              <th className="text-left p-2">Хугацаа</th>
              <th className="text-left p-2">Дүн</th>
              <th className="text-left p-2">Төлсөн</th>
              <th className="text-left p-2">Төлөв</th>
              <th className="text-left p-2">Эцсийн</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p._id} className="border-b last:border-0">
                <td className="p-2">{p.user?.lastName} {p.user?.firstName}</td>
                <td className="p-2">{p.period}</td>
                <td className="p-2">{p.amount.toLocaleString()}₮</td>
                <td className="p-2">{(p.paidAmount || 0).toLocaleString()}₮</td>
                <td className="p-2"><span className={`badge ${STATUS_BADGE[p.status]}`}>{p.status}</span></td>
                <td className="p-2 text-slate-500">{p.dueDate?.slice(0, 10)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
