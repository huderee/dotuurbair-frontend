import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle, Clock, CreditCard, Receipt } from 'lucide-react';
import { api } from '../../api/client.js';
import { dateText, EmptyState, money, statusLabel, typeLabel } from './ui.jsx';

const config = {
  unpaid: { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50 border-red-100' },
  partial: { icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-100' },
  paid: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50 border-green-100' },
  overdue: { icon: AlertCircle, color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
};

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/payments');
      setPayments(data.data || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function markPaid(payment) {
    setPaying(payment._id);
    try {
      await api.post(`/payments/${payment._id}/pay`, {
        amount: Math.max((payment.amount || 0) - (payment.paidAmount || 0), 0),
        method: 'bank',
      });
      await load();
    } finally {
      setPaying(null);
    }
  }

  const unpaid = payments.filter((p) => p.status !== 'paid');
  const unpaidTotal = unpaid.reduce((sum, p) => sum + Math.max((p.amount || 0) - (p.paidAmount || 0), 0), 0);
  const autumnPayment = payments.find((p) => p.period?.includes('Намрын') || p.period?.includes('Жилийн'));
  const isEntryConfirmed = autumnPayment?.status === 'paid';

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className={`rounded-xl border p-4 ${isEntryConfirmed ? 'bg-green-50 border-green-100' : 'bg-amber-50 border-amber-100'}`}>
        <p className={`font-semibold ${isEntryConfirmed ? 'text-green-800' : 'text-amber-800'}`}>
          {isEntryConfirmed ? 'Өрөөний баталгаажуулалт идэвхтэй' : 'Намрын төлбөр төлөгдсөний дараа өрөө баталгаажна'}
        </p>
        <p className={`text-sm mt-1 ${isEntryConfirmed ? 'text-green-700' : 'text-amber-700'}`}>
          {isEntryConfirmed
            ? 'Та байранд орох шаардлагатай эхний төлбөрөө төлсөн байна.'
            : 'Админ зөвшөөрсний дараа үүссэн намрын төлбөрийг төлж байж оршин суух төлөв идэвхжинэ.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <CreditCard className="text-blue-600 mb-3" size={22} />
          <p className="text-xs text-gray-500">Нийт үлдэгдэл</p>
          <p className="text-2xl font-semibold text-gray-800">{money(unpaidTotal)}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <Receipt className="text-amber-600 mb-3" size={22} />
          <p className="text-xs text-gray-500">Хүлээгдэж буй</p>
          <p className="text-2xl font-semibold text-gray-800">{unpaid.length}</p>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
          <CheckCircle className="text-green-600 mb-3" size={22} />
          <p className="text-xs text-gray-500">Төлөгдсөн</p>
          <p className="text-2xl font-semibold text-gray-800">{payments.filter((p) => p.status === 'paid').length}</p>
        </div>
      </div>

      {loading ? (
        <EmptyState icon={CreditCard} title="Төлбөрийн мэдээлэл уншиж байна..." />
      ) : payments.length === 0 ? (
        <EmptyState icon={CreditCard} title="Төлбөр байхгүй" text="Одоогоор нэхэмжлэл үүсээгүй байна." />
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800">Төлбөрийн жагсаалт</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {payments.map((payment) => {
              const cfg = config[payment.status] || config.unpaid;
              const Icon = cfg.icon;
              const remaining = Math.max((payment.amount || 0) - (payment.paidAmount || 0), 0);
              return (
                <div key={payment._id} className="p-5 flex flex-col md:flex-row md:items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${cfg.bg}`}>
                    <Icon size={18} className={cfg.color} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-gray-800">{payment.period}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.color}`}>{statusLabel(payment.status)}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{typeLabel(payment.kind)} · Дуусах: {dateText(payment.dueDate)}</p>
                    {payment.note && <p className="text-xs text-gray-500 mt-1">{payment.note}</p>}
                  </div>
                  <div className="md:text-right">
                    <p className="font-semibold text-gray-800">{money(remaining)}</p>
                    <p className="text-xs text-gray-400">Нийт: {money(payment.amount)}</p>
                  </div>
                  {payment.status !== 'paid' && (
                    <button disabled={paying === payment._id} onClick={() => markPaid(payment)} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-60">
                      {paying === payment._id ? 'Төлж байна...' : 'Төлөх'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
