import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { Building2, ArrowRight, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [loginName, setLoginName] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      const u = await login(loginName.trim(), password);
      nav(u.role === 'admin' ? '/admin' : u.role === 'teacher' ? '/teacher' : '/');
    } catch (e) {
      setErr(e.response?.data?.message || 'Нэвтрэхэд алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex">
      {/* LEFT PANEL - brand / info (зөвхөн дундаас дээш хэмжээтэй дэлгэц) */}
      <div className="hidden lg:flex flex-col justify-between p-12 flex-1 relative overflow-hidden">
        {/* abstract орчин үеийн дугуйнууд */}
        <div className="absolute top-20 -left-20 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-20">
            <div className="bg-amber-500 rounded-xl w-10 h-10 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Building2 size={20} className="text-slate-900" strokeWidth={2.5} />
            </div>
            <div>
              <div className="font-semibold text-white text-sm tracking-tight">МУИС · Баруун бүс</div>
              <div className="text-white/40 text-[0.7rem]">Дотуур байрны систем</div>
            </div>
          </div>

          <div className="max-w-md">
            <h1 className="text-5xl font-bold tracking-tight text-white leading-[1.2] bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
              Дотуур байрны цахим систем
            </h1>
            <p className="text-white/40 mt-5 text-sm leading-relaxed">
              Өрөө захиалга, гэрээ, төлбөр болон хүсэлтийг нэг дор удирдах боломжтой.
            </p>
          </div>
        </div>

        <div className="text-white/20 text-[0.7rem] relative z-10">
          © 2025 МУИС — Баруун бүсийн дотуур байр
        </div>
      </div>

      {/* RIGHT PANEL - login form (card) */}
      <div className="flex items-center justify-center w-full lg:max-w-[520px] p-6 md:p-8">
        <div className="w-full max-w-md animate-fade-up">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-10 justify-center">
            <div className="bg-amber-500 rounded-xl w-8 h-8 flex items-center justify-center">
              <Building2 size={16} className="text-slate-900" strokeWidth={2.5} />
            </div>
            <div className="font-semibold text-white text-sm">МУИС — Дотуур байр</div>
          </div>

          {/* Glassmorphic card */}
          <div className="backdrop-blur-xl bg-white/5 rounded-2xl border border-white/10 p-6 md:p-8 shadow-2xl">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-semibold text-white tracking-tight">Нэвтрэх</h2>
              <p className="text-white/40 text-sm mt-1">Системд нэвтрэх мэдээллээ оруулна уу</p>
            </div>

            <form onSubmit={submit} className="space-y-5">
              <div>
                <label className="block text-white/60 text-xs font-medium mb-1.5">Нэвтрэх нэр</label>
                <input
                  type="text"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-transparent transition-all duration-200"
                  placeholder="22b1num0000"
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-white/60 text-xs font-medium mb-1.5">Нууц үг</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-transparent transition-all duration-200 pr-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/80 transition-colors"
                  >
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {err && (
                <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2.5 text-rose-300 text-xs">
                  {err}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold py-2.5 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-amber-500/20"
              >
                {loading ? (
                  <span>Нэвтэрч байна...</span>
                ) : (
                  <>
                    Нэвтрэх <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <span className="text-white/40 text-sm">Шинэ элсэгч үү?</span>{' '}
              <Link to="/register" className="text-amber-400 hover:text-amber-300 text-sm font-medium transition-colors">
                Бүртгүүлэх
              </Link>
            </div>

            <div className="mt-5 text-center bg-white/5 border border-white/10 rounded-xl px-4 py-2">
              <p className="text-white/30 text-[0.7rem]">Оюутан бол west.edu.mn-ийн нэр/нууц үгээрээ нэвтэрнэ үү</p>
            </div>
          </div>
        </div>
      </div>

      {/* Fade-up animation styles */}
      <style>
        {`
          @keyframes fade-up {
            from {
              opacity: 0;
              transform: translateY(12px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .animate-fade-up {
            animation: fade-up 0.5s ease-out forwards;
          }
        `}
      </style>
    </div>
  );
}
