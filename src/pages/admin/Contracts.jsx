import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';

export default function AdminContracts() {
  const [list, setList] = useState([]);
  useEffect(() => {
    api.get('/contracts').then((r) => setList(r.data.data || []));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-slate-800">Гэрээ</h1>
      <div className="card overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="text-xs text-slate-500 border-b">
            <tr>
              <th className="text-left p-2">Оюутан</th>
              <th className="text-left p-2">Өрөө</th>
              <th className="text-left p-2">Эхлэл</th>
              <th className="text-left p-2">Дуусах</th>
              <th className="text-left p-2">Сарын</th>
              <th className="text-left p-2">Журам</th>
              <th className="text-left p-2">Төлөв</th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c._id} className="border-b last:border-0">
                <td className="p-2">{c.user?.lastName} {c.user?.firstName}</td>
                <td className="p-2">{c.room?.building}-{c.room?.roomNumber}</td>
                <td className="p-2">{c.startDate?.slice(0, 10)}</td>
                <td className="p-2">{c.endDate?.slice(0, 10)}</td>
                <td className="p-2">{c.monthlyFee?.toLocaleString()}₮</td>
                <td className="p-2">{c.rulesAccepted ? '✓' : '—'}</td>
                <td className="p-2">{c.status}</td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr><td colSpan={7} className="p-4 text-center text-slate-500">Гэрээ байхгүй</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
