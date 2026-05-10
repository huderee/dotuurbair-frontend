import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Bed, Building2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';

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
      const user = await login(loginName.trim(), password);
      nav(user.role === 'admin' ? '/admin' : user.role === 'teacher' ? '/teacher' : '/');
    } catch (error) {
      setErr(error.response?.data?.message || 'Нэвтрэхэд алдаа гарлаа.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-slate-950">
      <div className="hidden lg:flex flex-col justify-between p-12 flex-1 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(59,130,246,0.18),transparent_32%),radial-gradient(circle_at_80%_70%,rgba(99,102,241,0.16),transparent_30%)]" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-20">
            <div className="bg-blue-500 rounded-xl w-10 h-10 flex items-center justify-center">
              <Building2 size={20} className="text-white" />
            </div>
            <div>
              <div className="font-semibold text-white text-sm">МУИС · Дотуур байр</div>
              <div className="text-white/45 text-xs">Оюутны бүртгэлийн систем</div>
            </div>
          </div>
          <div className="max-w-md">
            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-6">
              <Bed className="text-blue-200" size={30} />
            </div>
            <h1 className="text-5xl font-bold text-white leading-tight">Дотуур байрны цахим портал</h1>
            <p className="text-white/55 mt-5 text-sm leading-6">
              Өрөөний хүсэлт, төлбөр, гэрээ болон зочны бүртгэлээ нэг дороос хялбар удирдаарай.
            </p>
          </div>
        </div>
        <div className="relative z-10 text-white/30 text-xs">© 2026 МУИС · Дотуур байрны систем</div>
      </div>

      <div className="flex items-center justify-center w-full lg:max-w-[520px] p-6 md:p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-10 justify-center">
            <div className="bg-blue-500 rounded-xl w-9 h-9 flex items-center justify-center">
              <Building2 size={17} className="text-white" />
            </div>
            <div className="font-semibold text-white text-sm">МУИС · Дотуур байр</div>
          </div>

          <div className="backdrop-blur-xl bg-white/5 rounded-2xl border border-white/10 p-6 md:p-8 shadow-2xl">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-semibold text-white">Нэвтрэх</h2>
              <p className="text-white/45 text-sm mt-1">Системд нэвтрэх мэдээллээ оруулна уу</p>
            </div>

            <form onSubmit={submit} className="space-y-5">
              <label className="block">
                <span className="block text-white/65 text-xs font-medium mb-1.5">Нэвтрэх нэр</span>
                <input
                  type="text"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/25 focus:outline-none focus:ring-2 focus:ring-blue-500/60"
                  placeholder="22b1num0000"
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  required
                />
              </label>

              <label className="block">
                <span className="block text-white/65 text-xs font-medium mb-1.5">Нууц үг</span>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-white/25 focus:outline-none focus:ring-2 focus:ring-blue-500/60 pr-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((value) => !value)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white/85"
                  >
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>

              {err && <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2.5 text-rose-200 text-xs">{err}</div>}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? 'Нэвтэрч байна...' : <>Нэвтрэх <ArrowRight size={16} /></>}
              </button>
            </form>

            <div className="mt-6 text-center">
              <span className="text-white/45 text-sm">Шинэ элсэгч үү?</span>{' '}
              <Link to="/register" className="text-blue-300 hover:text-blue-200 text-sm font-medium">
                Бүртгүүлэх
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
