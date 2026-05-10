import { useState } from 'react';
import { BookOpen, Building2, Calendar, ChevronDown, ChevronUp, CreditCard, FileText, Heart, MapPin, Users } from 'lucide-react';

const dormitories = [
  { id: 1, name: 'Оюутны I байр', location: 'СБД, 6-р хороо, Бага тойруу', fee: '630,000₮', type: 'Монгол болон гадаад оюутан' },
  { id: 2, name: 'Оюутны II байр', location: 'СБД, 6-р хороо, Бага тойруу', fee: '450,000₮', type: 'Бакалавр, магистр, доктор' },
  { id: 3, name: 'Оюутны III байр', location: 'СБД, 8-р хороо', fee: '630,000₮', type: 'Монгол оюутан' },
  { id: 4, name: 'Оюутны IV байр', location: 'СБД, 8-р хороо', fee: '500 USD', type: 'Гадаад оюутан, зочин профессор' },
  { id: 5, name: 'Оюутны V байр', location: 'СБД, 8-р хороо', fee: '450,000₮', type: 'Монгол оюутан' },
];

const steps = [
  ['Хүсэлт гаргах', 'Системд нэвтэрч байр, давхар, өрөөний хүсэлтээ илгээнэ.'],
  ['Жагсаалт үүсэх', 'Эрэмбийн дагуу хүсэлтийг шалгаж, хариу өгнө.'],
  ['Өрөө баталгаажуулах', 'Хуваарилагдсан өрөө, төлбөрийн мэдээллээ баталгаажуулна.'],
  ['Гэрээ байгуулах', 'Гэрээ болон дотоод журмыг зөвшөөрч оршин сууна.'],
];

const docs = [
  'Эрүүл мэндийн хуудас',
  'Байрны төлбөр төлсөн баримт',
  'Гэнэтийн ослын даатгал',
  'Эрүүл мэндийн даатгал',
];

function Accordion({ icon: Icon, title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <button onClick={() => setOpen((value) => !value)} className="w-full p-5 flex items-center justify-between text-left">
        <span className="flex items-center gap-2 font-semibold text-gray-800">
          <Icon size={18} className="text-blue-600" />
          {title}
        </span>
        {open ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
      </button>
      {open && <div className="px-5 pb-5 text-sm text-gray-600">{children}</div>}
    </div>
  );
}

export default function DormitoryInfo() {
  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 rounded-2xl p-6 md:p-8 text-white">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
            <Building2 size={28} />
          </div>
          <div>
            <p className="text-blue-100 text-sm">МУИС</p>
            <h2 className="text-3xl font-semibold">Дотуур байрны үйлчилгээ</h2>
            <p className="text-blue-100 text-sm mt-1">Байр, төлбөр, бүртгэлийн дараалал болон шаардлагатай бичиг баримт.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 text-center">
          <Building2 size={24} className="text-blue-600 mx-auto mb-2" />
          <p className="text-2xl font-semibold text-gray-800">5</p>
          <p className="text-sm text-gray-500">Оюутны байр</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 text-center">
          <Users size={24} className="text-green-600 mx-auto mb-2" />
          <p className="text-2xl font-semibold text-gray-800">1500+</p>
          <p className="text-sm text-gray-500">Жилд хүлээн авах оюутан</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 text-center">
          <Calendar size={24} className="text-amber-600 mx-auto mb-2" />
          <p className="text-2xl font-semibold text-gray-800">8-р сар</p>
          <p className="text-sm text-gray-500">Бүртгэлийн хугацаа</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center gap-2">
          <MapPin size={18} className="text-blue-600" />
          <h3 className="font-semibold text-gray-800">Байр, төлбөрийн мэдээлэл</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="p-3 text-left">Байр</th>
                <th className="p-3 text-left">Байршил</th>
                <th className="p-3 text-left">Зориулалт</th>
                <th className="p-3 text-left">Төлбөр</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {dormitories.map((dorm) => (
                <tr key={dorm.id} className="hover:bg-gray-50">
                  <td className="p-3 font-medium text-gray-800">{dorm.name}</td>
                  <td className="p-3 text-gray-600">{dorm.location}</td>
                  <td className="p-3 text-gray-600">{dorm.type}</td>
                  <td className="p-3 font-semibold text-blue-600">{dorm.fee}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-4">
          <Calendar size={18} className="text-blue-600" />
          <h3 className="font-semibold text-gray-800">Бүртгэлийн дараалал</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {steps.map(([title, desc], index) => (
            <div key={title} className="rounded-xl bg-gray-50 border border-gray-100 p-4">
              <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-semibold mb-3">{index + 1}</div>
              <p className="font-medium text-gray-800">{title}</p>
              <p className="text-xs text-gray-500 mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      <Accordion icon={FileText} title="Шаардлагатай бичиг баримт">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {docs.map((doc) => (
            <div key={doc} className="flex items-center gap-3 rounded-lg bg-gray-50 p-3">
              <CreditCard size={16} className="text-blue-600" />
              <span>{doc}</span>
            </div>
          ))}
        </div>
      </Accordion>

      <Accordion icon={BookOpen} title="Дотуур байрны журам">
        Дотоур байранд оршин суухдаа гэрээ, дотоод журам, төлбөрийн хугацаа болон нийтийн эзэмшлийн талбайн дүрмийг мөрдөнө.
      </Accordion>

      <div className="bg-green-50 rounded-xl border border-green-100 p-5 flex gap-3">
        <Heart size={20} className="text-green-600 mt-0.5" />
        <div>
          <h3 className="font-semibold text-green-900">Тусгай өрөө</h3>
          <p className="text-sm text-green-800 mt-1">
            Тусгай хэрэгцээтэй, бүтэн өнчин, эсвэл гэр бүлийн нөхцөлтэй суралцагчид холбогдох материалаа бүрдүүлэн хүсэлт гаргах боломжтой.
          </p>
        </div>
      </div>
    </div>
  );
}
