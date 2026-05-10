import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';

const CONDITIONS = [
  { v: 'new', l: 'Шинэ' },
  { v: 'good', l: 'Сайн' },
  { v: 'fair', l: 'Дунд' },
  { v: 'damaged', l: 'Эвдэрсэн' },
  { v: 'missing', l: 'Дутуу' },
];

const emptyItem = { name: '', quantity: 1, condition: 'good', note: '' };
const emptyForm = { resident: '', room: '', type: 'check-in', items: [{ ...emptyItem }], damageCost: 0, notes: '' };

export default function AdminInventory() {
  const [list, setList] = useState([]);
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);

  async function load() {
    const [a, b, c] = await Promise.all([
      api.get('/inventory'),
      api.get('/users'),
      api.get('/rooms'),
    ]);
    setList(a.data.data || []);
    setUsers((b.data.data || []).filter((u) => u.role === 'student'));
    setRooms(c.data.data || []);
  }
  useEffect(() => { load(); }, []);

  function setItem(i, field, val) {
    const items = [...form.items];
    items[i] = { ...items[i], [field]: val };
    setForm({ ...form, items });
  }

  async function submit(e) {
    e.preventDefault();
    await api.post('/inventory', { ...form, damageCost: Number(form.damageCost) || 0 });
    setForm(emptyForm);
    setShowForm(false);
    load();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-800">Эд хогшлын акт</h1>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Болих' : '+ Шинэ акт'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="card space-y-3">
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="label">Оршин суугч</label>
              <select className="input" required value={form.resident} onChange={(e) => setForm({ ...form, resident: e.target.value })}>
                <option value="">Сонгох...</option>
                {users.map((u) => <option key={u._id} value={u._id}>{u.lastName} {u.firstName}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Өрөө</label>
              <select className="input" required value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })}>
                <option value="">Сонгох...</option>
                {rooms.map((r) => <option key={r._id} value={r._id}>{r.building}-{r.roomNumber}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Төрөл</label>
              <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="check-in">Орохдоо</option>
                <option value="check-out">Гарахдаа</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Эд зүйлсийн жагсаалт</label>
            <div className="space-y-2">
              {form.items.map((it, i) => (
                <div key={i} className="grid sm:grid-cols-12 gap-2">
                  <input className="input sm:col-span-4" placeholder="нэр (ор, ширээ...)" value={it.name} onChange={(e) => setItem(i, 'name', e.target.value)} />
                  <input type="number" className="input sm:col-span-2" placeholder="тоо" value={it.quantity} onChange={(e) => setItem(i, 'quantity', Number(e.target.value))} />
                  <select className="input sm:col-span-2" value={it.condition} onChange={(e) => setItem(i, 'condition', e.target.value)}>
                    {CONDITIONS.map((c) => <option key={c.v} value={c.v}>{c.l}</option>)}
                  </select>
                  <input className="input sm:col-span-3" placeholder="тэмдэглэл" value={it.note} onChange={(e) => setItem(i, 'note', e.target.value)} />
                  <button type="button" className="btn-secondary sm:col-span-1" onClick={() => setForm({ ...form, items: form.items.filter((_, j) => j !== i) })}>×</button>
                </div>
              ))}
            </div>
            <button type="button" className="btn-secondary mt-2 text-xs" onClick={() => setForm({ ...form, items: [...form.items, { ...emptyItem }] })}>
              + Мөр нэмэх
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="label">Эвдрэлийн төлбөр (₮)</label>
              <input type="number" className="input" value={form.damageCost} onChange={(e) => setForm({ ...form, damageCost: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Нэмэлт тэмдэглэл</label>
              <input className="input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
          </div>

          <div className="flex justify-end">
            <button className="btn-primary">Акт хадгалах</button>
          </div>
        </form>
      )}

      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-xs text-slate-500 border-b">
            <tr>
              <th className="text-left p-2">Огноо</th>
              <th className="text-left p-2">Оршин суугч</th>
              <th className="text-left p-2">Өрөө</th>
              <th className="text-left p-2">Төрөл</th>
              <th className="text-left p-2">Эд зүйлс</th>
              <th className="text-left p-2">Эвдрэл</th>
            </tr>
          </thead>
          <tbody>
            {list.map((v) => (
              <tr key={v._id} className="border-b last:border-0">
                <td className="p-2 text-xs">{new Date(v.createdAt).toLocaleDateString('mn-MN')}</td>
                <td className="p-2">{v.resident?.lastName} {v.resident?.firstName}</td>
                <td className="p-2">{v.room?.building}-{v.room?.roomNumber}</td>
                <td className="p-2">{v.type === 'check-in' ? 'Орохдоо' : 'Гарахдаа'}</td>
                <td className="p-2 text-xs">{v.items?.length || 0} зүйл</td>
                <td className="p-2">{v.damageCost?.toLocaleString() || 0}₮</td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={6} className="p-4 text-center text-slate-500">Акт алга</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
