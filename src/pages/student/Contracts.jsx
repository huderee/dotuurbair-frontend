import { useEffect, useState } from 'react';
import { BookOpen, Calendar, CheckCircle, FileText, Shield } from 'lucide-react';
import { api } from '../../api/client.js';
import { dateText, EmptyState, money, statusLabel } from './ui.jsx';

export default function Contracts() {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/contracts');
      setContracts(data.data || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function acceptRules(id) {
    setAccepting(id);
    try {
      await api.post(`/contracts/${id}/accept-rules`);
      await load();
    } finally {
      setAccepting(null);
    }
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
            <FileText className="text-blue-600" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Гэрээ болон дотоод журам</h2>
            <p className="text-sm text-gray-500 mt-1">Идэвхтэй гэрээ, төлбөр болон журам зөвшөөрсөн төлөв.</p>
          </div>
        </div>
      </div>

      {loading ? (
        <EmptyState icon={FileText} title="Гэрээ уншиж байна..." />
      ) : contracts.length === 0 ? (
        <EmptyState icon={FileText} title="Гэрээ байхгүй" text="Өрөө баталгаажсаны дараа гэрээ үүснэ." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {contracts.map((contract) => (
            <div key={contract._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-100">
                    <CheckCircle size={12} />
                    {statusLabel(contract.status)}
                  </span>
                  <h3 className="font-semibold text-gray-800 mt-3">
                    {contract.room?.building || '-'} байр · {contract.room?.roomNumber || '-'} тоот
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">{dateText(contract.startDate)} - {dateText(contract.endDate)}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-800">{money(contract.monthlyFee)}</p>
                  <p className="text-xs text-gray-400">сарын</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-5">
                <div className="p-3 rounded-lg bg-gray-50">
                  <Calendar size={16} className="text-gray-500 mb-2" />
                  <p className="text-xs text-gray-500">Барьцаа</p>
                  <p className="font-medium text-gray-800">{money(contract.deposit)}</p>
                </div>
                <div className="p-3 rounded-lg bg-gray-50">
                  <Shield size={16} className="text-gray-500 mb-2" />
                  <p className="text-xs text-gray-500">Журам</p>
                  <p className="font-medium text-gray-800">{contract.rulesAccepted ? 'Зөвшөөрсөн' : 'Хүлээгдэж байна'}</p>
                </div>
              </div>

              {!contract.rulesAccepted && (
                <button
                  disabled={accepting === contract._id}
                  onClick={() => acceptRules(contract._id)}
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-60"
                >
                  <BookOpen size={16} />
                  {accepting === contract._id ? 'Баталгаажуулж байна...' : 'Дотоод журам зөвшөөрөх'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
