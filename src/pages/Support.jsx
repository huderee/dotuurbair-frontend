import { BookOpen, HelpCircle, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';

const items = [
  { icon: Phone, title: 'Утас', text: '7500 0000', sub: 'Ажлын өдөр 09:00-18:00' },
  { icon: Mail, title: 'Имэйл', text: 'dorm@num.edu.mn', sub: 'Санал хүсэлт илгээх' },
  { icon: MapPin, title: 'Байршил', text: 'МУИС Баруун бүс', sub: 'Дотуур байрны алба' },
  { icon: MessageCircle, title: 'Шуурхай тусламж', text: 'Жижүүрийн ажилтан', sub: 'Яаралтай үед холбогдоно уу' },
];

const faq = [
  ['Өрөөний хүсэлт хэрхэн илгээх вэ?', 'Хүсэлт цэс рүү орж шинэ хүсэлт үүсгэнэ.'],
  ['Төлбөрийн мэдээлэл хаана харагдах вэ?', 'Төлбөр цэс дээр нэхэмжлэл, үлдэгдэл харагдана.'],
  ['Гэрээний журам зөвшөөрөх хэрэгтэй юу?', 'Гэрээ цэс дээр дотоод журмыг зөвшөөрч баталгаажуулна.'],
];

export default function Support() {
  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
            <HelpCircle className="text-blue-600" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Тусламж</h2>
            <p className="text-sm text-gray-500">Дотуур байрны системтэй холбоотой лавлагаа.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {items.map((item) => (
          <div key={item.title} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <item.icon className="text-blue-600 mb-3" size={20} />
            <p className="text-xs text-gray-500">{item.title}</p>
            <p className="font-semibold text-gray-800 mt-1">{item.text}</p>
            <p className="text-xs text-gray-400 mt-1">{item.sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="text-blue-600" size={18} />
          <h3 className="font-semibold text-gray-800">Түгээмэл асуулт</h3>
        </div>
        <div className="space-y-3">
          {faq.map(([q, a]) => (
            <div key={q} className="p-4 rounded-xl bg-gray-50 border border-gray-100">
              <p className="font-medium text-gray-800">{q}</p>
              <p className="text-sm text-gray-600 mt-1">{a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
