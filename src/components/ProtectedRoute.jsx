import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--surface-2)' }}>
        <div 
          className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: 'var(--gold) transparent transparent transparent' }}
        />
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (roles && !roles.includes(user.role)) {
    // Хэрэв оюутан админ хуудас руу орох гэвэл нүүр хуудас руу
    return <Navigate to={user.role === 'admin' ? '/admin' : user.role === 'teacher' ? '/teacher' : '/'} replace />;
  }
  
  // children өгсөн бол түүнийг буцаана; үгүй бол child route-уудыг render хийнэ
  return children ?? <Outlet />;
}
