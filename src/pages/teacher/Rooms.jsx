import { useEffect, useMemo, useState } from 'react';
import { BedDouble, Building2, DoorOpen, Search, Wrench } from 'lucide-react';
import { api } from '../../api/client.js';

const AMENITY_OPTIONS = ['Ор', 'Ширээ', 'Сандал', 'Хувцасны шүүгээ', 'Номын тавиур', 'Wi-Fi бүс', 'Дундын угаалгын өрөө', 'Дулаан халаалт', 'Цонх', 'Засвар сайн'];

export default function TeacherRooms() {
  const [rooms, setRooms] = useState([]);
  const [query, setQuery] = useState('');
  const [building, setBuilding] = useState('all');
  const [editing, setEditing] = useState(null);
  const [amenities, setAmenities] = useState([]);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('available');

  async function load() {
    const { data } = await api.get('/rooms');
    setRooms(data.data || []);
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    return rooms.filter((room) => {
      if (building !== 'all' && room.building !== building) return false;
      const text = `${room.building} ${room.roomNumber} ${room.floor} ${room.notes || ''}`.toLowerCase();
      return text.includes(query.toLowerCase());
    });
  }, [building, query, rooms]);

  const summary = useMemo(() => ({
    rooms: rooms.length,
    capacity: rooms.reduce((sum, room) => sum + (room.capacity || 0), 0),
    occupied: rooms.reduce((sum, room) => sum + (room.occupied || 0), 0),
    maintenance: rooms.filter((room) => room.status === 'maintenance').length,
  }), [rooms]);

  function startEdit(room) {
    setEditing(room);
    setAmenities(room.amenities || []);
    setNotes(room.notes || '');
    setStatus(room.status || 'available');
  }

  async function saveRoom(e) {
    e.preventDefault();
    await api.put(`/rooms/${editing._id}`, { amenities, notes, status });
    setEditing(null);
    await load();
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Stat icon={Building2} label="Нийт өрөө" value={summary.rooms} />
        <Stat icon={BedDouble} label="Нийт ор" value={summary.capacity} />
        <Stat icon={DoorOpen} label="Эзэлсэн" value={`${summary.occupied}/${summary.capacity}`} />
        <Stat icon={Wrench} label="Засвартай" value={summary.maintenance} />
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col md:flex-row gap-3">
        <label className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Өрөөний дугаар, давхар хайх" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <select className="input md:w-48" value={building} onChange={(e) => setBuilding(e.target.value)}>
          <option value="all">Бүх байр</option>
          <option value="1">1-р байр</option>
          <option value="2">2-р байр</option>
        </select>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="text-xs text-gray-500 border-b bg-gray-50">
                <tr>
                  <th className="text-left p-3">Өрөө</th>
                  <th className="text-left p-3">Дүүргэлт</th>
                  <th className="text-left p-3">Сул ор</th>
                  <th className="text-left p-3">Боломжууд</th>
                  <th className="text-left p-3">Төлөв</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((room) => {
                  const free = Math.max((room.capacity || 0) - (room.occupied || 0), 0);
                  return (
                    <tr key={room._id} className="border-b last:border-0">
                      <td className="p-3 font-medium text-gray-800">{room.building}-р байр, {room.roomNumber} тоот <span className="text-gray-400 font-normal">({room.floor}-р давхар)</span></td>
                      <td className="p-3">{room.occupied}/{room.capacity}</td>
                      <td className="p-3">{free} ор</td>
                      <td className="p-3 max-w-sm">
                        <div className="flex flex-wrap gap-1">
                          {(room.amenities || []).slice(0, 4).map((item) => <span key={item} className="text-xs rounded-full bg-blue-50 text-blue-700 px-2 py-1">{item}</span>)}
                        </div>
                      </td>
                      <td className="p-3"><Status value={room.status} /></td>
                      <td className="p-3 text-right">
                        <button onClick={() => startEdit(room)} className="text-sm text-blue-600 hover:text-blue-700">Засах</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          {editing ? (
            <form onSubmit={saveRoom} className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-800">{editing.building}-р байр, {editing.roomNumber} тоот</h3>
                <p className="text-sm text-gray-500">Өрөөний боломж, тэмдэглэл, төлөв шинэчилнэ.</p>
              </div>
              <label>
                <span className="label">Төлөв</span>
                <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="available">Сул / авах боломжтой</option>
                  <option value="full">Дүүрсэн</option>
                  <option value="maintenance">Засвартай</option>
                </select>
              </label>
              <div>
                <span className="label">Өрөөнд байгаа боломжууд</span>
                <div className="grid grid-cols-1 gap-2">
                  {AMENITY_OPTIONS.map((item) => (
                    <label key={item} className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm">
                      <input type="checkbox" checked={amenities.includes(item)} onChange={(e) => setAmenities(e.target.checked ? [...amenities, item] : amenities.filter((v) => v !== item))} />
                      {item}
                    </label>
                  ))}
                </div>
              </div>
              <label>
                <span className="label">Тэмдэглэл</span>
                <textarea className="input" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </label>
              <div className="flex justify-end gap-2">
                <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>Болих</button>
                <button className="btn-primary">Хадгалах</button>
              </div>
            </form>
          ) : (
            <div className="text-sm text-gray-500">
              <h3 className="font-semibold text-gray-800 mb-2">Өрөө сонгоод засна</h3>
              Оюутан өрөө сонгохдоо энд оруулсан боломжуудыг харна. Засвартай төлөв тавьсан өрөө хүсэлт батлах сонголтод орохгүй.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
      <Icon size={20} className="text-blue-600 mb-3" />
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-semibold text-gray-800">{value}</p>
    </div>
  );
}

function Status({ value }) {
  const cls = value === 'maintenance' ? 'bg-amber-50 text-amber-700' : value === 'full' ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700';
  const text = value === 'maintenance' ? 'Засвартай' : value === 'full' ? 'Дүүрсэн' : 'Сул';
  return <span className={`rounded-full px-2 py-1 text-xs ${cls}`}>{text}</span>;
}
