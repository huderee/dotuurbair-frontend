import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Bell, Calendar, CheckCircle, DollarSign, Info, MessageCircle, X } from 'lucide-react';
import { api } from '../api/client.js';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [show, setShow] = useState(false);
  const dropdownRef = useRef(null);

  async function loadNotifications() {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.data || []);
    } catch {
      setNotifications([]);
    }
  }

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setShow(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function markAsRead(id) {
    await api.put(`/notifications/${id}/read`).catch(() => {});
    loadNotifications();
  }

  async function markAllAsRead() {
    await api.put('/notifications/read-all').catch(() => {});
    loadNotifications();
  }

  function iconFor(type) {
    const cls = 'mt-0.5';
    if (type === 'success') return <CheckCircle size={15} className={`${cls} text-green-500`} />;
    if (type === 'warning') return <AlertCircle size={15} className={`${cls} text-amber-500`} />;
    if (type === 'payment') return <DollarSign size={15} className={`${cls} text-blue-500`} />;
    if (type === 'request') return <MessageCircle size={15} className={`${cls} text-purple-500`} />;
    if (type === 'room') return <Calendar size={15} className={`${cls} text-pink-500`} />;
    return <Info size={15} className={`${cls} text-slate-500`} />;
  }

  function formatDate(date) {
    const now = new Date();
    const value = new Date(date);
    const diffMs = now - value;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 1) return 'Саяхан';
    if (diffMins < 60) return `${diffMins} минутын өмнө`;
    if (diffHours < 24) return `${diffHours} цагийн өмнө`;
    if (diffDays < 7) return `${diffDays} өдрийн өмнө`;
    return value.toLocaleDateString('mn-MN');
  }

  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <div className="relative" ref={dropdownRef}>
      <button onClick={() => setShow((value) => !value)} className="relative p-2.5 hover:bg-gray-100 rounded-xl transition-colors">
        <Bell size={19} className="text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 min-w-2 h-2 bg-red-500 rounded-full" />
        )}
      </button>

      {show && (
        <div className="absolute right-0 top-full mt-2 w-80 md:w-96 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h4 className="text-gray-800 font-semibold">Мэдэгдэл</h4>
              <p className="text-xs text-gray-400">{unreadCount} шинэ</p>
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button onClick={markAllAsRead} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-lg hover:bg-gray-200">
                  Бүгдийг уншсан
                </button>
              )}
              <button onClick={() => setShow(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X size={15} />
              </button>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-gray-50">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell size={32} className="text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Мэдэгдэл байхгүй</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <button
                  key={notif._id}
                  onClick={() => markAsRead(notif._id)}
                  className={`w-full text-left px-4 py-3 flex gap-3 hover:bg-gray-50 ${!notif.read ? 'bg-blue-50' : ''}`}
                >
                  {iconFor(notif.type)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800 font-medium truncate">{notif.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{notif.message}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs text-gray-400">{formatDate(notif.createdAt)}</span>
                      {notif.link && (
                        <Link to={notif.link} onClick={(e) => e.stopPropagation()} className="text-xs text-blue-600 hover:underline">
                          Дэлгэрэнгүй
                        </Link>
                      )}
                    </div>
                  </div>
                  {!notif.read && <span className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
