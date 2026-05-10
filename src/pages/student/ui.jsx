import { X } from 'lucide-react';

export function money(value) {
  return `${Number(value || 0).toLocaleString()}₮`;
}

export function dateText(value) {
  if (!value) return '-';
  return new Date(value).toLocaleDateString('mn-MN');
}

export function statusLabel(status) {
  const labels = {
    pending: 'Хүлээгдэж байна',
    approved: 'Баталгаажсан',
    rejected: 'Татгалзсан',
    cancelled: 'Цуцлагдсан',
    pending_payment: 'Төлбөр хүлээгдэж байна',
    unpaid: 'Төлөгдөөгүй',
    partial: 'Хэсэгчлэн төлсөн',
    paid: 'Төлсөн',
    overdue: 'Хугацаа хэтэрсэн',
    active: 'Идэвхтэй',
    ended: 'Дууссан',
    resolved: 'Шийдвэрлэсэн',
    open: 'Нээлттэй',
    none: 'Байхгүй',
  };
  return labels[status] || status || '-';
}

export function typeLabel(type) {
  const labels = {
    application: 'Дотуур байранд орох',
    room_change: 'Өрөө солих',
    maintenance: 'Засвар үйлчилгээ',
    leave: 'Гарах хүсэлт',
    other: 'Бусад',
    rent: 'Сарын төлбөр',
    deposit: 'Барьцаа',
    fine: 'Торгууль',
  };
  return labels[type] || type || 'Бусад';
}

export function EmptyState({ icon: Icon, title, text }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-10 text-center">
      {Icon && <Icon size={34} className="mx-auto text-gray-300 mb-3" />}
      <p className="font-medium text-gray-700">{title}</p>
      {text && <p className="text-sm text-gray-500 mt-1">{text}</p>}
    </div>
  );
}

export function Modal({ title, children, onClose, width = 'max-w-2xl' }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-3 sm:p-4">
      <div className={`w-full ${width} max-h-[calc(100vh-2rem)] bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0">
          <h3 className="font-semibold text-gray-800">{title}</h3>
          <button type="button" onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl">
            <X size={18} />
          </button>
        </div>
        <div className="overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
