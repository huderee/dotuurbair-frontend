import { useEffect, useState } from 'react';
import { Check, LogOut, Plus, Send, UserPlus, Users, X } from 'lucide-react';
import { api } from '../../api/client.js';
import { dateText, EmptyState } from './ui.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';

export default function Visitors() {
  const { user } = useAuth();
  const [visitors, setVisitors] = useState([]);
  const [invites, setInvites] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({ name: '', phone: '', purpose: '' });
  const [roommate, setRoommate] = useState({ loginName: '', room: '', message: '' });
  const [saving, setSaving] = useState(false);
  const [inviteSaving, setInviteSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function load() {
    const [v, i, r] = await Promise.all([
      api.get('/visitors'),
      api.get('/visitors/roommate-invites'),
      api.get('/rooms?hasSpace=true'),
    ]);
    setVisitors(v.data.data || []);
    setInvites(i.data.data || []);
    setRooms(r.data.data || []);
  }

  useEffect(() => { load().catch(() => {}); }, []);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/visitors', form);
      setForm({ name: '', phone: '', purpose: '' });
      await load();
    } finally {
      setSaving(false);
    }
  }

  async function sendInvite(e) {
    e.preventDefault();
    setInviteSaving(true);
    setMsg('');
    setErr('');
    try {
      await api.post('/visitors/roommate-invites', roommate);
      setRoommate({ loginName: '', room: '', message: '' });
      setMsg('Хамт орох хүсэлт илгээгдлээ. Нөгөө оюутан зөвшөөрсний дараа багш руу хүсэлт очно.');
      await load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Хүсэлт илгээхэд алдаа гарлаа.');
    } finally {
      setInviteSaving(false);
    }
  }

  async function respondInvite(id, decision) {
    await api.post(`/visitors/roommate-invites/${id}/respond`, { decision });
    await load();
  }

  async function checkout(id) {
    await api.post(`/visitors/${id}/checkout`);
    await load();
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <form onSubmit={submit} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 h-fit">
          <div className="flex items-center gap-2 mb-4">
            <UserPlus className="text-blue-600" size={20} />
            <h2 className="font-semibold text-gray-800">Зочин бүртгүүлэх</h2>
          </div>
          <div className="space-y-3">
            <input className="input" placeholder="Зочны нэр" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input className="input" placeholder="Утас" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <textarea className="input min-h-24" placeholder="Зорилго" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} />
            <button disabled={saving} className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-60">
              <Plus size={16} />
              {saving ? 'Бүртгэж байна...' : 'Бүртгэх'}
            </button>
          </div>
        </form>

        <form onSubmit={sendInvite} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 h-fit">
          <div className="flex items-center gap-2 mb-4">
            <Users className="text-indigo-600" size={20} />
            <h2 className="font-semibold text-gray-800">Хамт орох хүсэлт</h2>
          </div>
          <div className="space-y-3">
            <input className="input" placeholder="Хамт орох оюутны нэвтрэх нэр" value={roommate.loginName} onChange={(e) => setRoommate({ ...roommate, loginName: e.target.value })} required />
            <select className="input" value={roommate.room} onChange={(e) => setRoommate({ ...roommate, room: e.target.value })}>
              <option value="">Хүсэх өрөө сонгохгүй</option>
              {rooms.map((room) => (
                <option key={room._id} value={room._id}>
                  {room.building}-р байр · {room.floor}-р давхар · {room.roomNumber} тоот ({room.occupied}/{room.capacity})
                </option>
              ))}
            </select>
            <textarea className="input min-h-24" placeholder="Тайлбар" value={roommate.message} onChange={(e) => setRoommate({ ...roommate, message: e.target.value })} />
            {msg && <div className="rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100 p-3 text-sm">{msg}</div>}
            {err && <div className="rounded-lg bg-rose-50 text-rose-700 border border-rose-100 p-3 text-sm">{err}</div>}
            <button disabled={inviteSaving} className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-60">
              <Send size={16} />
              {inviteSaving ? 'Илгээж байна...' : 'Хамт орох хүсэлт илгээх'}
            </button>
          </div>
        </form>
      </div>

      <section className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800">Хамт орох хүсэлтүүд</h3>
          <p className="text-sm text-gray-500">Таны илгээсэн болон танд ирсэн хүсэлтүүд.</p>
        </div>
        <div className="divide-y divide-gray-50">
          {invites.map((invite) => (
            <div key={invite._id} className="p-5 flex flex-col lg:flex-row lg:items-center gap-4">
              <div className="flex-1">
                <p className="font-medium text-gray-800">
                  {invite.fromUser?.loginName} → {invite.toUser?.loginName}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {invite.room ? `${invite.room.building}-р байр ${invite.room.roomNumber} тоот` : 'Өрөө сонгоогүй'} · {invite.message || 'Тайлбаргүй'}
                </p>
                <Status value={invite.status} />
              </div>
              {invite.status === 'pending' && invite.toUser?._id === user?._id && (
                <div className="flex gap-2">
                  <button onClick={() => respondInvite(invite._id, 'rejected')} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-100">
                    <X size={15} /> Татгалзах
                  </button>
                  <button onClick={() => respondInvite(invite._id, 'accepted')} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-600 text-white">
                    <Check size={15} /> Зөвшөөрөх
                  </button>
                </div>
              )}
            </div>
          ))}
          {!invites.length && <div className="p-8 text-center text-gray-500">Хамт орох хүсэлт байхгүй байна.</div>}
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="font-semibold text-gray-800">Зочны бүртгэлийн түүх</h3>
        {visitors.length === 0 ? (
          <EmptyState icon={Users} title="Зочны бүртгэл байхгүй" />
        ) : (
          visitors.map((visitor) => (
            <div key={visitor._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col md:flex-row md:items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
                <Users className="text-purple-600" size={18} />
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-800">{visitor.name}</p>
                <p className="text-xs text-gray-400">{visitor.phone || 'Утасгүй'} · {dateText(visitor.checkInAt)}</p>
                {visitor.purpose && <p className="text-sm text-gray-600 mt-1">{visitor.purpose}</p>}
              </div>
              {visitor.checkOutAt ? (
                <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-500">Гарсан: {dateText(visitor.checkOutAt)}</span>
              ) : (
                <button onClick={() => checkout(visitor._id)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-sm">
                  <LogOut size={15} />
                  Гаргах
                </button>
              )}
            </div>
          ))
        )}
      </section>
    </div>
  );
}

function Status({ value }) {
  const map = {
    pending: ['Хүлээгдэж буй', 'bg-amber-50 text-amber-700 border-amber-100'],
    accepted: ['Зөвшөөрсөн', 'bg-emerald-50 text-emerald-700 border-emerald-100'],
    rejected: ['Татгалзсан', 'bg-rose-50 text-rose-700 border-rose-100'],
    sent_to_teacher: ['Багш руу илгээгдсэн', 'bg-blue-50 text-blue-700 border-blue-100'],
  };
  const [label, cls] = map[value] || map.pending;
  return <span className={`inline-flex mt-2 text-xs px-2 py-1 rounded-full border ${cls}`}>{label}</span>;
}
