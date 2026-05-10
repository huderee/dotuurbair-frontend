import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';

export default function Users() {
  const [list, setList] = useState([]);
  const [q, setQ] = useState('');
  const [showAdmin, setShowAdmin] = useState(false);
  const [admin, setAdmin] = useState({ loginName: '', password: '', firstName: '', lastName: '' });

  async function load() {
    const { data } = await api.get(`/users${q ? `?q=${encodeURIComponent(q)}` : ''}`);
    setList(data.data || []);
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  async function setRole(id, role) {
    await api.put(`/users/${id}`, { role });
    load();
  }
  async function toggleActive(u) {
    await api.put(`/users/${u._id}`, { isActive: !u.isActive });
    load();
  }
  async function createAdmin(e) {
    e.preventDefault();
    await api.post('/users/admin', admin);
    setAdmin({ loginName: '', password: '', firstName: '', lastName: '' });
    setShowAdmin(false);
    load();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-800">Хэрэглэгчид</h1>
        <button className="btn-secondary" onClick={() => setShowAdmin((s) => !s)}>
          {showAdmin ? 'Хаах' : 'Админ нэмэх'}
        </button>
      </div>

      {showAdmin && (
        <form onSubmit={createAdmin} className="card grid sm:grid-cols-4 gap-3">
          <input className="input" placeholder="loginName" required value={admin.loginName} onChange={(e) => setAdmin({ ...admin, loginName: e.target.value })} />
          <input className="input" placeholder="password" type="password" required value={admin.password} onChange={(e) => setAdmin({ ...admin, password: e.target.value })} />
          <input className="input" placeholder="Овог" value={admin.lastName} onChange={(e) => setAdmin({ ...admin, lastName: e.target.value })} />
          <input className="input" placeholder="Нэр" value={admin.firstName} onChange={(e) => setAdmin({ ...admin, firstName: e.target.value })} />
          <div className="sm:col-span-4 flex justify-end">
            <button className="btn-primary">Үүсгэх</button>
          </div>
        </form>
      )}

      <div className="flex gap-2">
        <input className="input" placeholder="Хайх..." value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-secondary" onClick={load}>Хайх</button>
      </div>

      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-xs text-slate-500 border-b">
            <tr>
              <th className="text-left p-2">Login</th>
              <th className="text-left p-2">Нэр</th>
              <th className="text-left p-2">И-мэйл</th>
              <th className="text-left p-2">Эх сурвалж</th>
              <th className="text-left p-2">Эрх</th>
              <th className="text-left p-2">Идэвхтэй</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((u) => (
              <tr key={u._id} className="border-b last:border-0">
                <td className="p-2">{u.loginName}</td>
                <td className="p-2">{u.lastName} {u.firstName}</td>
                <td className="p-2 text-slate-500">{u.email || '-'}</td>
                <td className="p-2">{u.source}</td>
                <td className="p-2">
                  <select className="input py-1 text-xs" value={u.role} onChange={(e) => setRole(u._id, e.target.value)}>
                    <option value="student">student</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="p-2">{u.isActive ? '✓' : '—'}</td>
                <td className="p-2 text-right">
                  <button className="text-xs text-indigo-600" onClick={() => toggleActive(u)}>
                    {u.isActive ? 'Идэвхгүй' : 'Идэвхжүүлэх'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
