import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';

export default function Residents() {
  const [list, setList] = useState([]);

  async function load() {
    const { data } = await api.get('/residents?status=living');
    setList(data.data || []);
  }
  useEffect(() => { load(); }, []);

  async function checkout(id) {
    if (!confirm('Гаргах уу?')) return;
    await api.post(`/residents/${id}/checkout`);
    load();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-800">Оршин суугч</h1>
      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-xs text-slate-500 border-b">
            <tr>
              <th className="text-left p-2">Оюутан</th>
              <th className="text-left p-2">Утас</th>
              <th className="text-left p-2">Өрөө</th>
              <th className="text-left p-2">Орсон</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((r) => (
              <tr key={r._id} className="border-b last:border-0">
                <td className="p-2">{r.user?.lastName} {r.user?.firstName} ({r.user?.loginName})</td>
                <td className="p-2 text-slate-500">{r.user?.phone || '-'}</td>
                <td className="p-2">{r.room?.building}-{r.room?.roomNumber}</td>
                <td className="p-2">{r.checkInDate?.slice(0, 10)}</td>
                <td className="p-2 text-right">
                  <button className="text-xs text-rose-600" onClick={() => checkout(r._id)}>Гаргах</button>
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr><td colSpan={5} className="p-4 text-center text-slate-500">Оршин суугч байхгүй</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
