import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useState } from 'react';
import {
  AlertTriangle,
  BadgePercent,
  BedDouble,
  Building2,
  CalendarOff,
  CreditCard,
  FileText,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ScrollText,
  Search,
  ShieldCheck,
  UserCircle,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import NotificationBell from './NotificationBell.jsx';

const studentNav = [
  { to: '/', label: 'Хяналтын самбар', icon: LayoutDashboard, end: true },
  { to: '/my-room', label: 'Миний өрөө', icon: BedDouble },
  { to: '/requests', label: 'Хүсэлт', icon: Inbox },
  { to: '/payments', label: 'Төлбөр', icon: CreditCard },
  { to: '/contracts', label: 'Гэрээ', icon: ScrollText },
  { to: '/leave', label: 'Чөлөө авах', icon: CalendarOff },
  { to: '/violations', label: 'Зөрчил', icon: AlertTriangle },
  { to: '/visitors', label: 'Зочин', icon: UserPlus },
  { to: '/support', label: 'Тусламж', icon: HelpCircle },
];

const teacherNav = [
  { to: '/teacher', label: 'Багшийн самбар', icon: LayoutDashboard, end: true },
  { to: '/teacher/requests', label: 'Орох хүсэлтүүд', icon: Inbox },
  { to: '/teacher/rooms', label: 'Өрөө, ор', icon: BedDouble },
  { to: '/teacher/residents', label: 'Оршин суугчид', icon: Users },
  { to: '/teacher/violations', label: 'Зөрчил, сануулга', icon: AlertTriangle },
  { to: '/profile', label: 'Профайл', icon: UserCircle },
];

const adminNav = [
  { to: '/admin', label: 'Хяналтын самбар', icon: LayoutDashboard, end: true },
  { to: '/admin/rooms', label: 'Өрөөнүүд', icon: BedDouble },
  { to: '/admin/requests', label: 'Хүсэлтүүд', icon: Inbox },
  { to: '/admin/payments', label: 'Төлбөр', icon: CreditCard },
  { to: '/admin/contracts', label: 'Гэрээ', icon: FileText },
  { to: '/admin/residents', label: 'Оршин суугчид', icon: Users },
  { to: '/admin/violations', label: 'Зөрчил', icon: AlertTriangle },
  { to: '/admin/visitors', label: 'Зочин', icon: UserPlus },
  { to: '/admin/inventory', label: 'Эд хөрөнгө', icon: Package },
  { to: '/admin/discounts', label: 'Хөнгөлөлт', icon: BadgePercent },
  { to: '/admin/users', label: 'Хэрэглэгчид', icon: UserCircle },
];

const titles = {
  '/': ['Хяналтын самбар', 'Дотуур байрны үйлчилгээ нэг дор'],
  '/my-room': ['Миний өрөө', 'Өрөө, ор, хамтран суугч болон боломжууд'],
  '/requests': ['Хүсэлт', 'Өрөө, засвар болон бусад хүсэлтүүд'],
  '/payments': ['Төлбөр', 'Нэхэмжлэл, төлөлтийн мэдээлэл'],
  '/contracts': ['Гэрээ', 'Дотуур байрны гэрээ, журам'],
  '/leave': ['Чөлөө авах', 'Гадуур хонох, түр чөлөө хүсэх бүртгэл'],
  '/violations': ['Зөрчил', 'Зөрчлийн бүртгэл ба торгууль'],
  '/visitors': ['Зочин', 'Зочны бүртгэл, гаралт'],
  '/support': ['Тусламж', 'Лавлагаа болон холбоо барих'],
  '/profile': ['Профайл', 'Хувийн мэдээлэл, зураг, нууц үг'],
  '/teacher': ['Багшийн самбар', 'Хүсэлт, өрөө, оршин суугч, зөрчлийн хяналт'],
  '/teacher/requests': ['Орох хүсэлтүүд', 'Оюутны хүсэлтийг шалгаж өрөө, ор онооно'],
  '/teacher/rooms': ['Өрөө, ор', 'Сул ор, давхар, өрөөний боломжууд'],
  '/teacher/residents': ['Оршин суугчид', 'Одоогоор байрлаж буй оюутнууд'],
  '/teacher/violations': ['Зөрчил, сануулга', 'Зөрчил бүртгэж оюутанд сануулга илгээнэ'],
  '/admin': ['Админ самбар', 'Системийн ерөнхий удирдлага'],
};

function fullName(user) {
  return [user?.lastName, user?.firstName].filter(Boolean).join(' ') || user?.loginName || 'Хэрэглэгч';
}

function roleLabel(role) {
  if (role === 'admin') return 'Админ';
  if (role === 'teacher') return 'Байрны багш';
  return 'Оюутан';
}

function Sidebar({ items, role, onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const avatar = user?.avatarDataUrl;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className={`h-screen bg-slate-950 text-white transition-all duration-300 flex flex-col flex-shrink-0 ${collapsed ? 'w-16' : 'w-64'}`}>
      <div className="p-4 border-b border-white/10 flex items-center justify-between min-h-[72px]">
        {!collapsed && (
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 bg-blue-500 rounded-xl flex items-center justify-center flex-shrink-0">
              {role === 'teacher' ? <ShieldCheck size={18} /> : <Building2 size={18} />}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">МУИС - Дотуур байр</p>
              <p className="text-xs text-slate-400 truncate">{roleLabel(role)}</p>
            </div>
          </div>
        )}
        <button onClick={() => setCollapsed((v) => !v)} className="p-1.5 hover:bg-white/10 rounded-lg">
          <Menu size={18} />
        </button>
      </div>

      <nav className="flex-1 py-3 overflow-y-auto">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              `w-full flex items-center gap-3 px-4 py-3 transition-all ${
                isActive ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              } ${collapsed ? 'justify-center' : ''}`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon size={19} className="flex-shrink-0" />
                {!collapsed && <span className="text-sm truncate">{item.label}</span>}
                {isActive && !collapsed && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-9 h-9 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0">
            {avatar ? <img src={avatar} alt="" className="w-full h-full object-cover" /> : <span className="text-xs font-semibold">{fullName(user).slice(0, 1).toUpperCase()}</span>}
          </div>
          {!collapsed && (
            <>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm truncate">{fullName(user)}</p>
                <p className="text-xs text-slate-400 truncate">{roleLabel(role)}</p>
              </div>
              <button onClick={handleLogout} className="p-1 hover:bg-white/10 rounded text-slate-400 hover:text-white">
                <LogOut size={15} />
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}

export default function Layout() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const role = user?.role || 'student';
  const items = role === 'admin' ? adminNav : role === 'teacher' ? teacherNav : studentNav;
  const current = titles[pathname] || (role === 'admin' ? ['Админ самбар', 'Системийн удирдлага'] : role === 'teacher' ? titles['/teacher'] : titles['/']);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <div className="hidden md:block">
        <Sidebar items={items} role={role} />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-black/50" onClick={() => setMobileOpen(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            <Sidebar items={items} role={role} onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 z-10 flex-shrink-0">
          <div className="flex items-center justify-between px-4 md:px-6 py-4">
            <div className="flex items-center gap-3 min-w-0">
              <button className="md:hidden p-2 hover:bg-gray-100 rounded-xl" onClick={() => setMobileOpen(true)}>
                {mobileOpen ? <X size={19} /> : <Menu size={19} />}
              </button>
              <div className="min-w-0">
                <h1 className="text-xl font-semibold text-gray-800 truncate">{current[0]}</h1>
                <p className="text-xs text-gray-500 mt-0.5 truncate">{current[1]}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden lg:flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2">
                <Search size={15} className="text-gray-400" />
                <input type="text" placeholder="Хайх..." className="bg-transparent text-sm outline-none w-40 text-gray-600 placeholder-gray-400" />
              </div>
              <NotificationBell />
              <NavLink to="/profile" className="hidden sm:flex items-center gap-2 p-1.5 rounded-xl hover:bg-gray-50">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-full overflow-hidden flex items-center justify-center text-white text-xs font-semibold">
                  {user?.avatarDataUrl ? <img src={user.avatarDataUrl} alt="" className="w-full h-full object-cover" /> : fullName(user).slice(0, 1).toUpperCase()}
                </div>
                <span className="text-sm text-gray-700 max-w-[160px] truncate">{fullName(user)}</span>
              </NavLink>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
