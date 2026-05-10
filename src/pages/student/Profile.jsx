import { useState } from 'react';
import { AlertCircle, Camera, CheckCircle, IdCard, KeyRound, Mail, MapPin, Phone, Save, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { api } from '../../api/client.js';

function roleLabel(role) {
  if (role === 'admin') return 'Админ';
  if (role === 'teacher') return 'Байрны багш';
  return 'Оюутан';
}

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    avatarDataUrl: user?.avatarDataUrl || '',
    gender: user?.gender || 'male',
    registerNumber: user?.registerNumber || '',
    program: user?.program || '',
    year: user?.year || 1,
    emergencyContact: {
      name: user?.emergencyContact?.name || '',
      phone: user?.emergencyContact?.phone || '',
      relation: user?.emergencyContact?.relation || '',
    },
  });
  const [password, setPassword] = useState({ oldPassword: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

  async function handleAvatar(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 800 * 1024) {
      setMessage({ type: 'error', text: 'Зураг 800KB-аас бага хэмжээтэй байх хэрэгтэй.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, avatarDataUrl: reader.result }));
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const { data } = await api.put('/users/profile', form);
      updateUser(data.data);
      setMessage({ type: 'success', text: 'Профайл амжилттай хадгалагдлаа.' });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Профайл хадгалахад алдаа гарлаа.' });
    } finally {
      setLoading(false);
    }
  }

  async function changePassword(e) {
    e.preventDefault();
    setPasswordMessage({ type: '', text: '' });
    if (password.newPassword.length < 6) {
      setPasswordMessage({ type: 'error', text: 'Шинэ нууц үг хамгийн багадаа 6 тэмдэгт байна.' });
      return;
    }
    if (password.newPassword !== password.confirm) {
      setPasswordMessage({ type: 'error', text: 'Шинэ нууц үг давталттайгаа таарахгүй байна.' });
      return;
    }
    try {
      await api.put('/users/password', { oldPassword: password.oldPassword, newPassword: password.newPassword });
      setPassword({ oldPassword: '', newPassword: '', confirm: '' });
      setPasswordMessage({ type: 'success', text: 'Нууц үг амжилттай солигдлоо.' });
    } catch (error) {
      setPasswordMessage({ type: 'error', text: error.response?.data?.message || 'Нууц үг солиход алдаа гарлаа.' });
    }
  }

  const initial = (user?.firstName || user?.loginName || '?')[0].toUpperCase();
  const fullName = [user?.lastName, user?.firstName].filter(Boolean).join(' ') || user?.loginName;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-6xl">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-blue-600 via-indigo-600 to-slate-900" />
        <div className="px-6 pb-6">
          <div className="flex items-end gap-5 -mt-10 mb-5">
            <div className="relative">
              <div className="rounded-2xl w-20 h-20 flex items-center justify-center text-2xl font-bold text-white shadow-lg ring-4 ring-white bg-gradient-to-br from-blue-500 to-indigo-600 overflow-hidden">
                {form.avatarDataUrl ? <img src={form.avatarDataUrl} alt="" className="w-full h-full object-cover" /> : initial}
              </div>
              <label title="Зураг солих" className="absolute -bottom-1 -right-1 rounded-full p-1.5 bg-white border border-gray-200 hover:bg-gray-50 transition cursor-pointer">
                <Camera size={12} className="text-gray-600" />
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
              </label>
            </div>
            <div className="pb-2 min-w-0">
              <div className="text-lg font-semibold text-gray-800 truncate">{fullName}</div>
              <div className="flex items-center gap-2 mt-1 text-sm text-gray-500 flex-wrap">
                <IdCard size={14} />
                <span>{user?.loginName}</span>
                <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-blue-100 text-blue-700">{roleLabel(user?.role)}</span>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 text-sm">
            <InfoChip icon={Mail} label="Имэйл" value={form.email || '-'} />
            <InfoChip icon={Phone} label="Утас" value={form.phone || '-'} />
            <InfoChip icon={MapPin} label="Хаяг" value={form.address || '-'} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <SectionTitle icon={User} title="Үндсэн мэдээлэл" subtitle="Овог нэр, холбоо барих болон яаралтай хүний мэдээлэл" />
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Овог"><input className="input" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></Field>
              <Field label="Нэр"><input className="input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></Field>
              <Field label="Имэйл" icon={Mail}><input type="email" className="input pl-9" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
              <Field label="Утас" icon={Phone}><input className="input pl-9" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
              <Field label="Гэрийн хаяг" icon={MapPin}><input className="input pl-9" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
              <Field label="Регистр"><input className="input" value={form.registerNumber} onChange={(e) => setForm({ ...form, registerNumber: e.target.value })} placeholder="УА00000000" /></Field>
            </div>

            {user?.role === 'student' && (
              <div className="grid sm:grid-cols-3 gap-4">
                <Field label="Хүйс">
                  <select className="input" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                    <option value="male">Эрэгтэй</option>
                    <option value="female">Эмэгтэй</option>
                    <option value="other">Бусад</option>
                  </select>
                </Field>
                <Field label="Хөтөлбөр"><input className="input" value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} /></Field>
                <Field label="Курс">
                  <select className="input" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}>
                    {[1, 2, 3, 4, 5].map((year) => <option key={year} value={year}>{year}-р курс</option>)}
                  </select>
                </Field>
              </div>
            )}

            <div className="grid sm:grid-cols-3 gap-4">
              <Field label="Яаралтай холбоо барих хүн"><input className="input" value={form.emergencyContact.name} onChange={(e) => setForm({ ...form, emergencyContact: { ...form.emergencyContact, name: e.target.value } })} /></Field>
              <Field label="Яаралтай утас"><input className="input" value={form.emergencyContact.phone} onChange={(e) => setForm({ ...form, emergencyContact: { ...form.emergencyContact, phone: e.target.value } })} /></Field>
              <Field label="Хамаарал"><input className="input" value={form.emergencyContact.relation} onChange={(e) => setForm({ ...form, emergencyContact: { ...form.emergencyContact, relation: e.target.value } })} /></Field>
            </div>

            {message.text && <Alert type={message.type}>{message.text}</Alert>}

            <div className="flex justify-end pt-2">
              <button disabled={loading} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60">
                <Save size={16} />
                {loading ? 'Хадгалж байна...' : 'Хадгалах'}
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <SectionTitle icon={KeyRound} title="Нууц үг" subtitle="Багш, оюутан өөрийн нууц үгээ солих боломжтой" />
          <form onSubmit={changePassword} className="space-y-4">
            <Field label="Одоогийн нууц үг"><input type="password" className="input" value={password.oldPassword} onChange={(e) => setPassword({ ...password, oldPassword: e.target.value })} /></Field>
            <Field label="Шинэ нууц үг"><input type="password" className="input" value={password.newPassword} onChange={(e) => setPassword({ ...password, newPassword: e.target.value })} /></Field>
            <Field label="Шинэ нууц үг давтах"><input type="password" className="input" value={password.confirm} onChange={(e) => setPassword({ ...password, confirm: e.target.value })} /></Field>
            {passwordMessage.text && <Alert type={passwordMessage.type}>{passwordMessage.text}</Alert>}
            <button className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800">
              <KeyRound size={16} /> Нууц үг солих
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100">
      <div className="rounded-xl w-10 h-10 flex items-center justify-center bg-blue-50">
        <Icon size={18} className="text-blue-600" />
      </div>
      <div>
        <h3 className="font-semibold text-gray-800">{title}</h3>
        <p className="text-xs text-gray-500">{subtitle}</p>
      </div>
    </div>
  );
}

function Field({ label, icon: Icon, children }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-gray-700 mb-1">{label}</span>
      <div className="relative">
        {Icon && <Icon size={16} className="text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />}
        {children}
      </div>
    </label>
  );
}

function InfoChip({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 flex items-start gap-2.5">
      <div className="rounded-md bg-white border border-gray-200 p-1.5">
        <Icon size={14} className="text-gray-500" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-xs uppercase text-gray-500 font-medium">{label}</div>
        <div className="text-sm text-gray-700 truncate">{value}</div>
      </div>
    </div>
  );
}

function Alert({ type, children }) {
  const styles = type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200';
  const Icon = type === 'success' ? CheckCircle : AlertCircle;
  return (
    <div className={`rounded-lg p-3 text-sm flex items-center gap-2 border ${styles}`}>
      <Icon size={16} />
      <span>{children}</span>
    </div>
  );
}
