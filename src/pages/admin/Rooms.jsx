import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';

const empty = { building: 'A', floor: 1, roomNumber: '', capacity: 4, gender: 'mixed', monthlyFee: 0, status: 'available' };

export default function Rooms() {
  const [list, setList] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  async function load() {
    const { data } = await api.get('/rooms');
    setList(data.data || []);
  }
  useEffect(() => { load(); }, []);

  function startEdit(r) { setEditing(r._id); setForm(r); }
  function startNew() { setEditing(null); setForm(empty); }

  async function submit(e) {
    e.preventDefault();
    if (editing) await api.put(`/rooms/${editing}`, form);
    else await api.post('/rooms', form);
    setForm(empty); setEditing(null); load();
  }

  async function remove(id) {
    if (!confirm('Устгах уу?')) return;
    await api.delete(`/rooms/${id}`);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-800">Өрөөнүүд</h1>
        <button className="btn-secondary" onClick={startNew}>Шинэ</button>
      </div>

      <form onSubmit={submit} className="card grid grid-cols-2 md:grid-cols-4 gap-3">
        <Field label="Байр">
          <input className="input" value={form.building} onChange={(e) => setForm({ ...form, building: e.target.value })} required />
        </Field>
        <Field label="Давхар">
          <input type="number" className="input" value={form.floor} onChange={(e) => setForm({ ...form, floor: +e.target.value })} required />
        </Field>
        <Field label="Өрөөний дугаар">
          <input className="input" value={form.roomNumber} onChange={(e) => setForm({ ...form, roomNumber: e.target.value })} required />
        </Field>
        <Field label="Хүчин чадал">
          <input type="number" className="input" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: +e.target.value })} />
        </Field>
        <Field label="Хүйс">
          <select className="input" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
            <option value="mixed">Холимог</option>
            <option value="male">Эрэгтэй</option>
            <option value="female">Эмэгтэй</option>
          </select>
        </Field>
        <Field label="Сарын төлбөр">
          <input type="number" className="input" value={form.monthlyFee} onChange={(e) => setForm({ ...form, monthlyFee: +e.target.value })} />
        </Field>
        <Field label="Төлөв">
          <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="available">available</option>
            <option value="full">full</option>
            <option value="maintenance">maintenance</option>
          </select>
        </Field>
        <div className="flex items-end">
          <button className="btn-primary w-full">{editing ? 'Хадгалах' : 'Үүсгэх'}</button>
        </div>
      </form>

      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-xs text-slate-500 border-b">
            <tr>
              <th className="text-left p-2">Байр</th>
              <th className="text-left p-2">Дугаар</th>
              <th className="text-left p-2">Давхар</th>
              <th className="text-left p-2">Эзэлсэн / Чадал</th>
              <th className="text-left p-2">Хүйс</th>
              <th className="text-left p-2">Сарын төлбөр</th>
              <th className="text-left p-2">Төлөв</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((r) => (
              <tr key={r._id} className="border-b last:border-0">
                <td className="p-2">{r.building}</td>
                <td className="p-2">{r.roomNumber}</td>
                <td className="p-2">{r.floor}</td>
                <td className="p-2">{r.occupied}/{r.capacity}</td>
                <td className="p-2">{r.gender}</td>
                <td className="p-2">{r.monthlyFee?.toLocaleString()}₮</td>
                <td className="p-2">{r.status}</td>
                <td className="p-2 text-right space-x-2">
                  <button className="text-xs text-indigo-600" onClick={() => startEdit(r)}>Засах</button>
                  <button className="text-xs text-rose-600" onClick={() => remove(r._id)}>Устгах</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}
