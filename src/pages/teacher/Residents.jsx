import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client.js';

export default function TeacherResidents() {
  const [list, setList] = useState([]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('living');

  async function load() {
    const { data } = await api.get(`/residents?status=${status}`);
    setList(data.data || []);
  }

  useEffect(() => { load(); }, [status]);

  const filtered = useMemo(() => {
    return list.filter((item) => {
      const user = item.user || {};
      const room = item.room || {};
      const text = `${user.lastName || ''} ${user.firstName || ''} ${user.loginName || ''} ${user.phone || ''} ${room.building || ''} ${room.roomNumber || ''}`.toLowerCase();
      return text.includes(query.toLowerCase());
    });
  }, [list, query]);

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row gap-3">
        <label className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Оюутан, код, утас, өрөөгөөр хайх" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <select className="input md:w-56" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="living">Идэвхтэй байрлаж буй</option>
          <option value="pending_payment">Төлбөр хүлээгдэж буй</option>
          <option value="left">Гарсан</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="text-xs text-gray-500 border-b bg-gray-50">
              <tr>
                <th className="text-left p-3">Оюутан</th>
                <th className="text-left p-3">Холбоо барих</th>
                <th className="text-left p-3">Өрөө / ор</th>
                <th className="text-left p-3">Төлөв</th>
                <th className="text-left p-3">Орсон огноо</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item._id} className="border-b last:border-0">
                  <td className="p-3">
                    <p className="font-medium text-gray-800">{item.user?.lastName} {item.user?.firstName}</p>
                    <p className="text-xs text-gray-500">{item.user?.loginName}</p>
                  </td>
                  <td className="p-3 text-gray-600">{item.user?.phone || '-'}</td>
                  <td className="p-3">{item.room?.building}-р байр, {item.room?.roomNumber} тоот, {item.bedNumber || '-'}-р ор</td>
                  <td className="p-3"><Status value={item.status} /></td>
                  <td className="p-3 text-gray-600">{item.checkInDate ? new Date(item.checkInDate).toLocaleDateString('mn-MN') : '-'}</td>
                  <td className="p-3 text-right">
                    <Link to="/teacher/violations" className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-700">
                      <AlertTriangle size={14} /> Сануулга
                    </Link>
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan={6} className="p-8 text-center text-gray-500">Оюутан олдсонгүй.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Status({ value }) {
  const cls = value === 'living' ? 'bg-emerald-50 text-emerald-700' : value === 'pending_payment' ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-600';
  const text = value === 'living' ? 'Байрлаж буй' : value === 'pending_payment' ? 'Төлбөр хүлээгдэж буй' : 'Гарсан';
  return <span className={`rounded-full px-2 py-1 text-xs ${cls}`}>{text}</span>;
}
