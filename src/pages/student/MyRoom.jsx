import { useEffect, useState } from 'react';
import { BedDouble, Building2, Calendar, DoorOpen, Sparkles, Users } from 'lucide-react';
import { api } from '../../api/client.js';
import { dateText, EmptyState, money } from './ui.jsx';

export default function MyRoom() {
  const [residency, setResidency] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/residents/me')
      .then((r) => setResidency(r.data.data))
      .catch(() => setResidency(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-4 md:p-6"><EmptyState icon={BedDouble} title="Өрөөний мэдээлэл уншиж байна..." /></div>;
  }

  if (!residency?.room) {
    return (
      <div className="p-4 md:p-6">
        <EmptyState icon={BedDouble} title="Өрөө хуваарилагдаагүй байна" text="Хүсэлт хэсгээс дотуур байранд орох хүсэлт илгээнэ үү." />
      </div>
    );
  }

  const room = residency.room;
  const active = residency.status === 'living';
  const roommates = residency.roommates || [];
  const items = [
    { icon: Building2, label: 'Байр', value: `${room.building || '-'}-р байр` },
    { icon: DoorOpen, label: 'Өрөө', value: `${room.roomNumber || '-'} тоот` },
    { icon: BedDouble, label: 'Миний ор', value: residency.bedNumber ? `${residency.bedNumber}-р ор` : '-' },
    { icon: Users, label: 'Дүүргэлт', value: `${room.occupied || 0}/${room.capacity || 0} оюутан` },
    { icon: Calendar, label: 'Орсон огноо', value: dateText(residency.checkInDate) },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      {!active && (
        <div className="rounded-xl bg-amber-50 border border-amber-100 p-4">
          <p className="font-semibold text-amber-800">Өрөө түр хуваарилагдсан байна</p>
          <p className="text-sm text-amber-700 mt-1">Намрын эхний төлбөр төлөгдсөний дараа оршин суух төлөв идэвхжинэ.</p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-br from-slate-900 to-blue-900 p-6 md:p-8 text-white">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center">
              <BedDouble size={28} />
            </div>
            <div>
              <p className="text-blue-100 text-sm">Миний өрөө</p>
              <h2 className="text-3xl font-semibold">{room.building}-р байр · {room.roomNumber} тоот</h2>
              <p className="text-blue-100 text-sm mt-1">
                {room.floor || '-'}-р давхар · {residency.bedNumber ? `${residency.bedNumber}-р ор · ` : ''}
                {active ? 'Идэвхтэй оршин суугч' : 'Төлбөр хүлээгдэж байна'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
          {items.map((item) => (
            <div key={item.label} className="p-5">
              <item.icon size={18} className="text-blue-600 mb-3" />
              <p className="text-xs text-gray-500">{item.label}</p>
              <p className="font-semibold text-gray-800 mt-1">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Өрөөний мэдээлэл</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <Info label="Төлөв" value={active ? 'Идэвхтэй' : 'Төлбөр хүлээгдэж байна'} />
            <Info label="Сарын төлбөр" value={money(room.monthlyFee || residency.contract?.monthlyFee)} />
            <Info label="Багтаамж" value={`${room.capacity || 0} хүн`} />
            <Info label="Одоогийн хүн" value={`${room.occupied || 0} хүн`} />
          </div>

          <div className="mt-5">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={17} className="text-blue-600" />
              <h4 className="font-semibold text-gray-800">Өрөөнд байгаа боломжууд</h4>
            </div>
            <div className="flex flex-wrap gap-2">
              {(room.amenities || []).map((item) => (
                <span key={item} className="rounded-full bg-blue-50 text-blue-700 border border-blue-100 px-3 py-1 text-sm">{item}</span>
              ))}
              {!room.amenities?.length && <span className="text-sm text-gray-500">Одоогоор бүртгэсэн боломж алга.</span>}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Хамтран суугчид</h3>
          <div className="space-y-3">
            {roommates.map((mate) => (
              <div key={mate._id} className="rounded-xl bg-gray-50 border border-gray-100 p-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 text-white flex items-center justify-center overflow-hidden">
                  {mate.user?.avatarDataUrl ? <img src={mate.user.avatarDataUrl} alt="" className="w-full h-full object-cover" /> : (mate.user?.firstName || mate.user?.loginName || '?').slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-gray-800 truncate">{mate.user?.lastName} {mate.user?.firstName}</p>
                  <p className="text-xs text-gray-500">{mate.bedNumber || '-'}-р ор · {mate.status === 'living' ? 'байрлаж буй' : 'төлбөр хүлээгдэж буй'}</p>
                </div>
              </div>
            ))}
            {!roommates.length && <p className="text-sm text-gray-500">Одоогоор өөр хамтран суугч бүртгэгдээгүй байна.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="p-3 rounded-lg bg-gray-50">
      <p className="text-gray-500">{label}</p>
      <p className="font-medium text-gray-800">{value}</p>
    </div>
  );
}
