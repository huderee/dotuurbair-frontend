import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Home, UserRound } from 'lucide-react';
import { api } from '../../api/client.js';
import { Modal, money } from './ui.jsx';

const fallbackOptions = {
  buildings: [
    { building: '1', label: '1-р байр', floors: 4, roomsPerFloor: 20, totalRooms: 80 },
    { building: '2', label: '2-р байр', floors: 5, roomsPerFloor: 30, totalRooms: 150 },
  ],
  fees: { 1: 1000000, 2: 600000, 3: 500000, 4: 400000 },
  plans: [
    { value: 'split', label: '2 хувааж төлөх', description: 'Намар 50%-ийг төлөөд, үлдсэн 50%-ийг хавар төлнө.' },
    { value: 'full', label: 'Шууд бүрэн төлөх', description: 'Байранд орохоос өмнө жилийн төлбөрөө бүрэн төлнө.' },
  ],
};

const steps = [
  { icon: Home, label: 'Өрөө ба төлбөр' },
  { icon: UserRound, label: 'Оюутны мэдээлэл' },
];

export default function RequestModal({ onClose, onCreated }) {
  const [step, setStep] = useState(0);
  const [options, setOptions] = useState(fallbackOptions);
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({
    type: 'application',
    desiredBuilding: '1',
    desiredFloor: 1,
    preferredRoom: '',
    desiredOccupancy: 4,
    paymentPlan: 'split',
    title: 'Дотуур байранд орох хүсэлт',
    description: '',
    rulesAgreed: false,
    applicantInfo: {
      gender: 'male',
      registerNumber: '',
      program: '',
      year: 1,
      phone: '',
      emergencyName: '',
      emergencyPhone: '',
      emergencyRelation: '',
    },
    priority: {
      isRural: false,
      year: 1,
      hasDisability: false,
      isOrphan: false,
      hasSiblingInUniversity: false,
    },
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/rooms/options')
      .then((res) => setOptions(res.data.data || fallbackOptions))
      .catch(() => setOptions(fallbackOptions));
  }, []);

  useEffect(() => {
    api.get(`/rooms?building=${form.desiredBuilding}&floor=${form.desiredFloor}&hasSpace=true`)
      .then((res) => setRooms(res.data.data || []))
      .catch(() => setRooms([]));
  }, [form.desiredBuilding, form.desiredFloor]);

  const selectedBuilding = options.buildings.find((item) => item.building === form.desiredBuilding) || options.buildings[0];
  const floors = useMemo(() => Array.from({ length: selectedBuilding?.floors || 1 }, (_, index) => index + 1), [selectedBuilding]);
  const fee = Number(options.fees?.[form.desiredOccupancy] || 0);
  const autumn = Math.round(fee / 2);
  const spring = fee - autumn;

  function setField(key, value) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'desiredBuilding') {
        next.desiredFloor = 1;
        next.preferredRoom = '';
      }
      if (key === 'desiredFloor') next.preferredRoom = '';
      return next;
    });
  }

  function setApplicant(key, value) {
    setForm((prev) => {
      const applicantInfo = { ...prev.applicantInfo, [key]: value };
      const priority = key === 'year' ? { ...prev.priority, year: Number(value) } : prev.priority;
      return { ...prev, applicantInfo, priority };
    });
  }

  function setPriority(key, value) {
    setForm((prev) => ({ ...prev, priority: { ...prev.priority, [key]: value } }));
  }

  function validateStep() {
    setError('');
    if (step === 0 && !form.preferredRoom) {
      setError('Орохыг хүссэн өрөөний дугаараа сонгоно уу.');
      return false;
    }
    if (step === 1) {
      if (!form.applicantInfo.registerNumber || !form.applicantInfo.phone) {
        setError('Регистр болон утасны дугаараа бөглөнө үү.');
        return false;
      }
      if (!form.applicantInfo.emergencyName || !form.applicantInfo.emergencyPhone) {
        setError('Яаралтай холбоо барих хүний нэр, утсыг бөглөнө үү.');
        return false;
      }
      if (!form.rulesAgreed) {
        setError('Дотуур байрны журам болон төлбөрийн нөхцөлийг зөвшөөрнө үү.');
        return false;
      }
    }
    return true;
  }

  function next() {
    if (!validateStep()) return;
    setStep((value) => Math.min(value + 1, steps.length - 1));
  }

  async function submit(e) {
    e.preventDefault();
    if (!validateStep()) return;
    setSaving(true);
    setError('');
    try {
      await api.post('/requests', {
        ...form,
        desiredFloor: Number(form.desiredFloor),
        desiredOccupancy: Number(form.desiredOccupancy),
      });
      await onCreated?.();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Хүсэлт илгээхэд алдаа гарлаа.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="Өрөөний хүсэлт гаргах" onClose={onClose} width="max-w-3xl">
      <form onSubmit={submit}>
        <div className="px-5 py-4 border-b border-gray-100 bg-gray-50">
          <div className="grid grid-cols-2 gap-2">
            {steps.map((item, index) => (
              <button
                type="button"
                key={item.label}
                onClick={() => index < step && setStep(index)}
                className={`flex items-center gap-2 rounded-xl px-3 py-2 text-left transition ${index === step ? 'bg-blue-600 text-white' : index < step ? 'bg-white text-blue-700 border border-blue-100' : 'bg-white text-gray-500 border border-gray-100'}`}
              >
                <item.icon size={16} />
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 space-y-4">
          {step === 0 && <RoomStep form={form} options={options} rooms={rooms} floors={floors} selectedBuilding={selectedBuilding} fee={fee} autumn={autumn} spring={spring} setField={setField} />}
          {step === 1 && <StudentStep form={form} setApplicant={setApplicant} setPriority={setPriority} setField={setField} />}

          <label className="block">
            <span className="text-sm text-gray-600">Нэмэлт тайлбар</span>
            <textarea className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 min-h-20 outline-none focus:border-blue-500" value={form.description} onChange={(e) => setField('description', e.target.value)} placeholder="Онцгой нөхцөл, хүсэлт, тайлбар байвал бичнэ үү" />
          </label>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-100 px-3 py-2 text-sm text-red-700">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 bg-white border-t border-gray-100 px-5 py-4 flex items-center justify-between gap-3">
          <button type="button" onClick={step === 0 ? onClose : () => setStep(step - 1)} className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50">
            {step === 0 ? 'Болих' : 'Буцах'}
          </button>
          {step < steps.length - 1 ? (
            <button type="button" onClick={next} className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700">Үргэлжлүүлэх</button>
          ) : (
            <button disabled={saving} className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60">
              {saving ? 'Илгээж байна...' : 'Хүсэлт илгээх'}
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}

function RoomStep({ form, options, rooms, floors, selectedBuilding, fee, autumn, spring, setField }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Select label="Байр" value={form.desiredBuilding} onChange={(value) => setField('desiredBuilding', value)}>
          {options.buildings.map((building) => <option key={building.building} value={building.building}>{building.label} · {building.totalRooms} өрөө</option>)}
        </Select>
        <Select label="Давхар" value={form.desiredFloor} onChange={(value) => setField('desiredFloor', Number(value))}>
          {floors.map((floor) => <option key={floor} value={floor}>{floor}-р давхар</option>)}
        </Select>
        <Select label="Өрөөний дугаар" value={form.preferredRoom} onChange={(value) => setField('preferredRoom', value)}>
          <option value="">Сонгох...</option>
          {rooms.map((room) => (
            <option key={room._id} value={room._id}>{room.roomNumber} тоот · сул {Math.max((room.capacity || 0) - (room.occupied || 0), 0)} ор</option>
          ))}
        </Select>
      </div>

      <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 text-sm text-blue-800">
        {selectedBuilding.label}: {selectedBuilding.floors} давхар, нийт {selectedBuilding.totalRooms} өрөөтэй. Багш өрөө, орыг шалгаж зөвшөөрсний дараа төлбөр үүснэ.
      </div>

      {form.preferredRoom && (
        <div className="rounded-xl bg-gray-50 border border-gray-100 p-3">
          <p className="text-sm font-medium text-gray-800 mb-2">Сонгосон өрөөний боломжууд</p>
          <div className="flex flex-wrap gap-2">
            {(rooms.find((room) => room._id === form.preferredRoom)?.amenities || []).map((item) => (
              <span key={item} className="rounded-full bg-white border border-gray-200 px-3 py-1 text-xs text-gray-700">{item}</span>
            ))}
          </div>
        </div>
      )}

      <div>
        <span className="text-sm text-gray-600">Өрөөний дүүргэлтийн сонголт</span>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
          {[1, 2, 3, 4].map((count) => (
            <button type="button" key={count} onClick={() => setField('desiredOccupancy', count)} className={`rounded-xl border p-3 text-left transition ${Number(form.desiredOccupancy) === count ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}>
              <p className="font-semibold text-gray-800">{count} хүнтэй</p>
              <p className="text-xs text-gray-500">{money(options.fees?.[count])}</p>
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="text-sm text-gray-600">Төлбөр төлөх хэлбэр</span>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
          {options.plans.map((plan) => (
            <button type="button" key={plan.value} onClick={() => setField('paymentPlan', plan.value)} className={`rounded-xl border p-3 text-left transition ${form.paymentPlan === plan.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'}`}>
              <p className="font-semibold text-gray-800">{plan.label}</p>
              <p className="text-xs text-gray-500">{plan.description}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-gray-50 border border-gray-100 p-4 text-sm">
        <div className="flex justify-between gap-3">
          <span className="text-gray-500">Сонгосон төлбөр</span>
          <strong className="text-gray-800">{money(fee)}</strong>
        </div>
        <p className="mt-2 text-gray-600">
          {form.paymentPlan === 'split'
            ? <>Багш зөвшөөрсний дараа намрын <strong>{money(autumn)}</strong> төлбөр төлөгдөж байж өрөө баталгаажна. Үлдсэн <strong>{money(spring)}</strong>-ийг хавар төлөх боломжтой.</>
            : 'Багш зөвшөөрсний дараа бүтэн дүнгээр төлж өрөөгөө баталгаажуулна.'}
        </p>
      </div>
    </div>
  );
}

function StudentStep({ form, setApplicant, setPriority, setField }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Select label="Хүйс" value={form.applicantInfo.gender} onChange={(value) => setApplicant('gender', value)}>
          <option value="male">Эрэгтэй</option>
          <option value="female">Эмэгтэй</option>
          <option value="other">Бусад</option>
        </Select>
        <Input label="Регистр" required value={form.applicantInfo.registerNumber} onChange={(value) => setApplicant('registerNumber', value)} placeholder="УА00000000" />
        <Input label="Хөтөлбөр/анги" value={form.applicantInfo.program} onChange={(value) => setApplicant('program', value)} placeholder="Програм хангамж" />
        <Input label="Утас" required value={form.applicantInfo.phone} onChange={(value) => setApplicant('phone', value)} placeholder="9900 0000" />
        <Input label="Яаралтай холбоо барих хүн" required value={form.applicantInfo.emergencyName} onChange={(value) => setApplicant('emergencyName', value)} placeholder="Эцэг/эхийн нэр" />
        <Input label="Яаралтай утас" required value={form.applicantInfo.emergencyPhone} onChange={(value) => setApplicant('emergencyPhone', value)} placeholder="8800 0000" />
        <Input label="Хамаарал" value={form.applicantInfo.emergencyRelation} onChange={(value) => setApplicant('emergencyRelation', value)} placeholder="Аав, ээж, ах, эгч..." />
        <Select label="Курс" value={form.priority.year} onChange={(value) => { setPriority('year', Number(value)); setApplicant('year', Number(value)); }}>
          {[1, 2, 3, 4, 5].map((year) => <option key={year} value={year}>{year}-р курс</option>)}
        </Select>
      </div>

      <div>
        <span className="text-sm text-gray-600">Эрэмбэ тооцох шалгуур</span>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
          {[
            ['isRural', 'Орон нутгийн харьяалалтай'],
            ['hasDisability', 'Хөгжлийн бэрхшээлтэй'],
            ['isOrphan', 'Бүтэн өнчин'],
            ['hasSiblingInUniversity', 'МУИС-д төрсөн ах/дүү суралцдаг'],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 rounded-lg bg-gray-50 border border-gray-100 px-3 py-2 text-sm">
              <input type="checkbox" checked={Boolean(form.priority[key])} onChange={(e) => setPriority(key, e.target.checked)} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>

      <label className="flex items-start gap-2 rounded-xl border border-gray-100 bg-gray-50 p-3 text-sm text-gray-700">
        <input type="checkbox" className="mt-1" checked={form.rulesAgreed} onChange={(e) => setField('rulesAgreed', e.target.checked)} />
        <span>Дотуур байрны дотоод журам, төлбөрийн нөхцөл, багш зөвшөөрсний дараа төлбөр төлж өрөө баталгаажих нөхцөлийг зөвшөөрч байна.</span>
      </label>
    </div>
  );
}

function Input({ label, value, onChange, placeholder, required }) {
  return (
    <label className="block">
      <span className="text-sm text-gray-600">{label}{required ? <span className="text-red-500"> *</span> : null}</span>
      <input required={required} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-blue-500" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </label>
  );
}

function Select({ label, value, onChange, children }) {
  return (
    <label className="block">
      <span className="text-sm text-gray-600">{label}</span>
      <select className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 outline-none focus:border-blue-500 bg-white" value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </label>
  );
}
