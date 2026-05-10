import { useEffect, useMemo, useState } from 'react';
import { CalendarOff, Clock, Send, ShieldCheck } from 'lucide-react';
import { api } from '../../api/client.js';

const initial = {
  title: 'Дотуур байрнаас түр чөлөө авах хүсэлт',
  startDate: '',
  endDate: '',
  reason: '',
  destination: '',
  emergencyPhone: '',
};

function statusLabel(status) {
  if (status === 'approved') return 'Зөвшөөрсөн';
  if (status === 'rejected') return 'Татгалзсан';
  if (status === 'cancelled') return 'Цуцлагдсан';
  return 'Хүлээгдэж буй';
}

export default function Leave() {
  const [form, setForm] = useState(initial);
  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function load() {
    const { data } = await api.get('/requests?type=leave');
    setRequests(data.data || []);
  }

  useEffect(() => { load().catch(() => setRequests([])); }, []);

  const active = useMemo(() => requests.find((item) => item.status === 'pending'), [requests]);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!form.startDate || !form.endDate || !form.reason || !form.destination || !form.emergencyPhone) {
      setError('Чөлөө авах хугацаа, очих газар, шалтгаан, холбоо барих утсаа бүрэн бөглөнө үү.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/requests', {
        type: 'leave',
        title: form.title,
        description: `Хугацаа: ${form.startDate} - ${form.endDate}\nОчих газар: ${form.destination}\nХолбоо барих утас: ${form.emergencyPhone}\nШалтгаан: ${form.reason}`,
      });
      setForm(initial);
      setMessage('Чөлөө авах хүсэлт илгээгдлээ. Байрны багш шалгаж зөвшөөрнө.');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Хүсэлт илгээхэд алдаа гарлаа.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-slate-900 to-blue-900 text-white p-6">
        <div className="max-w-2xl">
          <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center mb-4">
            <CalendarOff size={24} />
          </div>
          <h2 className="text-2xl font-semibold">Чөлөө авах хүсэлт</h2>
          <p className="text-blue-100 text-sm mt-2 leading-6">
            Гадуур хонох, хөдөө явах, эмнэлэгт үзүүлэх зэрэг түр гарах шаардлагатай үед байрны багшид урьдчилан хүсэлт илгээнэ.
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <form onSubmit={submit} className="xl:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Send size={18} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Шинэ чөлөөний хүсэлт</h3>
              <p className="text-xs text-gray-500">Багш зөвшөөрсний дараа бүртгэл хүчинтэй болно.</p>
            </div>
          </div>

          {active && (
            <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 text-sm text-amber-800">
              Танд хүлээгдэж буй чөлөөний хүсэлт байна. Шинэ хүсэлт илгээхээс өмнө багшийн шийдвэрийг хүлээнэ үү.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Эхлэх огноо"><input type="date" className="input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></Field>
            <Field label="Дуусах огноо"><input type="date" className="input" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></Field>
            <Field label="Очих газар"><input className="input" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} placeholder="Жишээ: Дархан, гэртээ" /></Field>
            <Field label="Холбоо барих утас"><input className="input" value={form.emergencyPhone} onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })} placeholder="9900 0000" /></Field>
          </div>

          <Field label="Шалтгаан">
            <textarea className="input" rows={4} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Яагаад чөлөө авах шаардлагатайгаа тодорхой бичнэ үү." />
          </Field>

          {message && <div className="rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100 p-3 text-sm">{message}</div>}
          {error && <div className="rounded-lg bg-rose-50 text-rose-700 border border-rose-100 p-3 text-sm">{error}</div>}

          <div className="flex justify-end">
            <button disabled={saving || Boolean(active)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">
              <Send size={16} /> {saving ? 'Илгээж байна...' : 'Хүсэлт илгээх'}
            </button>
          </div>
        </form>

        <aside className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck size={18} className="text-blue-600" />
            <h3 className="font-semibold text-gray-800">Санамж</h3>
          </div>
          <div className="space-y-3 text-sm text-gray-600">
            <p>Чөлөөний хүсэлт батлагдсаны дараа байрнаас гарах, орох цагийг жижүүрт бүртгүүлнэ.</p>
            <p>Хугацаа сунгах бол өмнөх хүсэлт дуусахаас өмнө дахин хүсэлт илгээнэ.</p>
            <p>Яаралтай холбоо барих утас үнэн зөв байх шаардлагатай.</p>
          </div>
        </aside>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800">Чөлөөний хүсэлтийн түүх</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {requests.map((item) => (
            <div key={item._id} className="p-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center">
                <Clock size={18} className="text-gray-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium text-gray-800">{item.title}</p>
                  <Status value={item.status} />
                </div>
                <p className="text-sm text-gray-600 whitespace-pre-line mt-2">{item.description}</p>
                {item.adminNote && <p className="text-sm text-blue-700 bg-blue-50 border border-blue-100 rounded-lg p-2 mt-2">Багшийн тэмдэглэл: {item.adminNote}</p>}
              </div>
            </div>
          ))}
          {!requests.length && <div className="p-8 text-center text-gray-500">Одоогоор чөлөөний хүсэлт байхгүй байна.</div>}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-gray-700 mb-1">{label}</span>
      {children}
    </label>
  );
}

function Status({ value }) {
  const cls = value === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : value === 'rejected' ? 'bg-rose-50 text-rose-700 border-rose-100' : 'bg-amber-50 text-amber-700 border-amber-100';
  return <span className={`text-xs px-2 py-1 rounded-full border ${cls}`}>{statusLabel(value)}</span>;
}
