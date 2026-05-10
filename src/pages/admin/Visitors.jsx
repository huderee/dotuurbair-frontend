import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';

const initial = { resident: '', name: '', idNumber: '', phone: '', relation: '', purpose: '' };

export default function AdminVisitors() {
  const [list, setList] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(initial);
  const [showActive, setShowActive] = useState(false);

  async function load() {
    const [a, b] = await Promise.all([
      api.get(`/visitors${showActive ? '?active=true' : ''}`),
      api.get('/users'),
    ]);
    setList(a.data.data || []);
    setUsers((b.data.data || []).filter((u) => u.role === 'student'));
  }
  useEffect(() => { load(); }, [showActive]);

  async function submit(e) {
    e.preventDefault();
    await api.post('/visitors', form);
    setForm(initial);
    load();
  }

  async function checkout(id) {
    await api.post(`/visitors/${id}/checkout`);
    load();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-800">Зочны бүртгэл</h1>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={showActive} onChange={(e) => setShowActive(e.target.checked)} />
          Зөвхөн идэвхтэй (гараагүй)
        </label>
      </div>

      <form onSubmit={submit} className="card grid sm:grid-cols-6 gap-3">
        <div className="sm:col-span-2">
          <label className="label">Оршин суугч</label>
          <select className="input" required value={form.resident} onChange={(e) => setForm({ ...form, resident: e.target.value })}>
            <option value="">Сонгох...</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>{u.lastName} {u.firstName}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label">Зочны нэр</label>
          <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="label">Регистр</label>
          <input className="input" value={form.idNumber} onChange={(e) => setForm({ ...form, idNumber: e.target.value })} />
        </div>
        <div>
          <label className="label">Утас</label>
          <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div>
          <label className="label">Холбоо</label>
          <input className="input" placeholder="ах, эгч, найз..." value={form.relation} onChange={(e) => setForm({ ...form, relation: e.target.value })} />
        </div>
        <div className="sm:col-span-5">
          <label className="label">Зорилго</label>
          <input className="input" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
        </div>
        <div className="sm:col-span-6 flex justify-end">
          <button className="btn-primary">Зочин бүртгэх</button>
        </div>
      </form>

      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-xs text-slate-500 border-b">
            <tr>
              <th className="text-left p-2">Оршин суугч</th>
              <th className="text-left p-2">Зочин</th>
              <th className="text-left p-2">Регистр</th>
              <th className="text-left p-2">Утас</th>
              <th className="text-left p-2">Холбоо</th>
              <th className="text-left p-2">Орсон</th>
              <th className="text-left p-2">Гарсан</th>
              <th className="text-left p-2"></th>
            </tr>
          </thead>
          <tbody>
            {list.map((v) => (
              <tr key={v._id} className="border-b last:border-0">
                <td className="p-2">{v.resident?.lastName} {v.resident?.firstName}</td>
                <td className="p-2">{v.name}</td>
                <td className="p-2">{v.idNumber}</td>
                <td className="p-2">{v.phone}</td>
                <td className="p-2">{v.relation}</td>
                <td className="p-2 text-xs">{new Date(v.checkInAt).toLocaleString('mn-MN')}</td>
                <td className="p-2 text-xs">{v.checkOutAt ? new Date(v.checkOutAt).toLocaleString('mn-MN') : '—'}</td>
                <td className="p-2">
                  {!v.checkOutAt && (
                    <button className="btn-secondary py-1 px-2 text-xs" onClick={() => checkout(v._id)}>
                      Гарсан гэж тэмдэглэх
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {!list.length && (
              <tr><td colSpan={8} className="p-4 text-center text-slate-500">Зочин алга</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
