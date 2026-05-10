import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';
import { api } from '../../api/client.js';
import { dateText, EmptyState, money, statusLabel } from './ui.jsx';

export default function Violations() {
  const [violations, setViolations] = useState([]);
  const [paying, setPaying] = useState(null);

  async function load() {
    const { data } = await api.get('/violations');
    setViolations(data.data || []);
  }

  useEffect(() => { load().catch(() => setViolations([])); }, []);

  async function payFine(id) {
    setPaying(id);
    try {
      await api.post(`/violations/${id}/pay-fine`);
      await load();
    } finally {
      setPaying(null);
    }
  }

  const openCount = violations.filter((v) => v.status !== 'resolved').length;

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <ShieldAlert className="text-red-600 mb-3" size={22} />
          <p className="text-xs text-gray-500">Нээлттэй зөрчил</p>
          <p className="text-2xl font-semibold text-gray-800">{openCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <CheckCircle className="text-green-600 mb-3" size={22} />
          <p className="text-xs text-gray-500">Шийдвэрлэсэн</p>
          <p className="text-2xl font-semibold text-gray-800">{violations.length - openCount}</p>
        </div>
      </div>

      {violations.length === 0 ? (
        <EmptyState icon={AlertTriangle} title="Зөрчил бүртгэгдээгүй" text="Танд одоогоор зөрчлийн бүртгэл алга." />
      ) : (
        <div className="space-y-3">
          {violations.map((violation) => (
            <div key={violation._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex flex-col md:flex-row md:items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                  <AlertTriangle className="text-red-600" size={18} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-gray-800">{violation.title || violation.reason || 'Зөрчил'}</p>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-100">{statusLabel(violation.status)}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{violation.description || violation.note || 'Тайлбар байхгүй.'}</p>
                  <p className="text-xs text-gray-400 mt-2">{dateText(violation.occurredAt || violation.createdAt)}</p>
                </div>
                <div className="md:text-right">
                  <p className="font-semibold text-gray-800">{money(violation.fine)}</p>
                  <p className="text-xs text-gray-400">Торгууль</p>
                  {violation.fine > 0 && violation.fineStatus !== 'paid' && (
                    <button disabled={paying === violation._id} onClick={() => payFine(violation._id)} className="mt-3 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-60">
                      {paying === violation._id ? 'Төлж байна...' : 'Торгууль төлөх'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
