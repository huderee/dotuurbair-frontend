import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function Register() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    loginName: '',
    password: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const nav = useNavigate();

  function update(key, value) {
    setForm({ ...form, [key]: value });
  }

  function next(e) {
    e.preventDefault();
    setErr('');
    if (!form.loginName.trim()) return setErr('Нэвтрэх нэр оруулна уу.');
    if (form.password.length < 6) return setErr('Нууц үг хамгийн багадаа 6 тэмдэгт байх ёстой.');
    setStep(1);
  }

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      await register(form);
      nav('/');
    } catch (error) {
      setErr(error.response?.data?.message || 'Бүртгэлд алдаа гарлаа.');
    } finally {
      setLoading(false);
    }
  }

  const pwStrength = Math.min(4, Math.max(1, Math.floor(form.password.length / 2)));

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <div className="hidden lg:flex flex-col justify-between p-12 flex-1 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_16%,rgba(59,130,246,0.18),transparent_32%),radial-gradient(circle_at_85%_75%,rgba(99,102,241,0.14),transparent_28%)]" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-20">
            <div className="bg-blue-500 rounded-xl w-10 h-10 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Building2 size={20} className="text-white" />
            </div>
            <div>
              <div className="font-semibold text-white text-sm">МУИС · Дотуур байр</div>
              <div className="text-white/45 text-xs">Оюутны бүртгэлийн систем</div>
            </div>
          </div>

          <div className="mb-8">
            <div className="text-white/35 text-xs uppercase tracking-wide mb-5">Бүртгэлийн алхамууд</div>
            {[
              { n: 1, label: 'Нэвтрэх мэдээлэл', sub: 'Нэвтрэх нэр, нууц үг' },
              { n: 2, label: 'Хувийн мэдээлэл', sub: 'Нэр, имэйл, утасны дугаар' },
            ].map((item, index) => {
              const done = step > index;
              const active = step === index;
              return (
                <div key={item.n} className="flex items-start gap-4 mb-5">
                  <div
                    className={`flex items-center justify-center rounded-full flex-shrink-0 w-8 h-8 mt-0.5 transition-all duration-200 ${
                      done ? 'bg-blue-500' : active ? 'bg-blue-500/20 border-2 border-blue-400' : 'bg-white/5 border border-white/10'
                    }`}
                  >
                    {done ? <CheckCircle2 size={15} className="text-white" /> : <span className={`text-xs font-semibold ${active ? 'text-blue-200' : 'text-white/35'}`}>{item.n}</span>}
                  </div>
                  <div>
                    <div className={`text-sm font-medium ${active ? 'text-white' : done ? 'text-white/55' : 'text-white/25'}`}>{item.label}</div>
                    <div className={`text-xs mt-0.5 ${active ? 'text-white/45' : 'text-white/20'}`}>{item.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-white/30 text-xs relative z-10">© 2026 МУИС · Дотуур байрны систем</div>
      </div>

      <div className="flex items-center justify-center w-full lg:max-w-[520px] p-6 md:p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="bg-blue-500 rounded-xl w-9 h-9 flex items-center justify-center">
              <Building2 size={17} className="text-white" />
            </div>
            <div className="font-semibold text-white text-sm">МУИС · Дотуур байр</div>
          </div>

          <div className="lg:hidden flex items-center gap-2 mb-6">
            {[0, 1].map((index) => (
              <div key={index} className={`h-1 rounded-full transition-all duration-300 ${index <= step ? 'bg-blue-500' : 'bg-white/10'}`} style={{ flex: index === step ? 2 : 1 }} />
            ))}
          </div>

          <div className="backdrop-blur-xl bg-white/5 rounded-2xl border border-white/10 p-6 md:p-8 shadow-2xl">
            <div className="mb-6">
              <div className="text-white/45 text-xs uppercase tracking-wide mb-1">{step + 1} / 2 алхам</div>
              <h2 className="text-2xl font-semibold text-white">{step === 0 ? 'Бүртгүүлэх' : 'Хувийн мэдээлэл'}</h2>
              <p className="text-white/45 text-sm mt-1">
                {step === 0 ? 'Нэвтрэх нэр болон нууц үгээ тохируулна уу' : 'Нэр болон холбоо барих мэдээллээ оруулна уу'}
              </p>
            </div>

            {step === 0 && (
              <form onSubmit={next} className="space-y-5">
                <label className="block">
                  <span className="block text-white/65 text-xs font-medium mb-1.5">Нэвтрэх нэр</span>
                  <input
                    type="text"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/25 focus:outline-none focus:ring-2 focus:ring-blue-500/60"
                    placeholder="22b1num0000"
                    value={form.loginName}
                    onChange={(e) => update('loginName', e.target.value)}
                    required
                    autoFocus
                  />
                  <p className="text-white/35 text-xs mt-1.5">west.edu.mn-ийн нэр эсвэл өөрийн бүртгэлийн нэр</p>
                </label>

                <label className="block">
                  <span className="block text-white/65 text-xs font-medium mb-1.5">Нууц үг</span>
                  <div className="relative">
                    <input
                      type={showPw ? 'text' : 'password'}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/25 focus:outline-none focus:ring-2 focus:ring-blue-500/60 pr-10"
                      placeholder="Хамгийн багадаа 6 тэмдэгт"
                      value={form.password}
                      onChange={(e) => update('password', e.target.value)}
                      required
                    />
                    <button type="button" onClick={() => setShowPw((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white/85">
                      {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {form.password.length > 0 && (
                    <div className="mt-2">
                      <div className="flex gap-1 mb-1">
                        {[1, 2, 3, 4].map((i) => (
                          <div
                            key={i}
                            className="h-1 flex-1 rounded-full transition-all duration-200"
                            style={{ background: i <= pwStrength ? (pwStrength <= 1 ? '#f43f5e' : pwStrength <= 2 ? '#f59e0b' : '#10b981') : 'rgba(255,255,255,0.08)' }}
                          />
                        ))}
                      </div>
                      <div className="text-xs text-white/45">{form.password.length < 6 ? 'Богино байна' : form.password.length < 8 ? 'Дундаж' : 'Хүчтэй нууц үг'}</div>
                    </div>
                  )}
                </label>

                {err && <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2.5 text-rose-200 text-xs">{err}</div>}

                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2">
                  Үргэлжлүүлэх <ArrowRight size={16} />
                </button>
              </form>
            )}

            {step === 1 && (
              <form onSubmit={submit} className="space-y-5">
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="block text-white/65 text-xs font-medium mb-1.5">Овог</span>
                    <input className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/25 focus:outline-none focus:ring-2 focus:ring-blue-500/60" placeholder="Болд" value={form.lastName} onChange={(e) => update('lastName', e.target.value)} autoFocus />
                  </label>
                  <label className="block">
                    <span className="block text-white/65 text-xs font-medium mb-1.5">Нэр</span>
                    <input className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/25 focus:outline-none focus:ring-2 focus:ring-blue-500/60" placeholder="Баяр" value={form.firstName} onChange={(e) => update('firstName', e.target.value)} />
                  </label>
                </div>

                <label className="block">
                  <span className="block text-white/65 text-xs font-medium mb-1.5">Имэйл хаяг</span>
                  <input type="email" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/25 focus:outline-none focus:ring-2 focus:ring-blue-500/60" placeholder="bayar@example.com" value={form.email} onChange={(e) => update('email', e.target.value)} />
                </label>

                <label className="block">
                  <span className="block text-white/65 text-xs font-medium mb-1.5">Утасны дугаар</span>
                  <input type="tel" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/25 focus:outline-none focus:ring-2 focus:ring-blue-500/60" placeholder="9900 0000" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
                </label>

                {err && <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2.5 text-rose-200 text-xs">{err}</div>}

                <div className="flex gap-3">
                  <button type="button" onClick={() => { setStep(0); setErr(''); }} className="bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl px-5 py-2.5 text-white/75 hover:text-white flex items-center gap-2">
                    <ArrowLeft size={16} /> Буцах
                  </button>
                  <button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60">
                    {loading ? 'Бүртгэж байна...' : <>Бүртгүүлэх <ArrowRight size={16} /></>}
                  </button>
                </div>
              </form>
            )}

            <div className="mt-6 text-center">
              <span className="text-white/45 text-sm">Бүртгэлтэй юу?</span>{' '}
              <Link to="/login" className="text-blue-300 hover:text-blue-200 text-sm font-medium">
                Нэвтрэх
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
