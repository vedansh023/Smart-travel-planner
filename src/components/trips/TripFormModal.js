import { useState } from 'react';
import { Modal, Input, Select, Button, Textarea } from '../ui';
import { TRIP_STATUSES } from '../../utils';

const GRADIENTS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
];

const EMOJIS = ['🌍', '🏖️', '🏔️', '🗼', '🗽', '🏝️', '🌋', '🏯', '🎌', '🌅', '🏕️', '🚢'];

const DEFAULT_FORM = {
  title: '', destination: '', start_date: '', end_date: '',
  budget: '', currency: 'USD', status: 'planning',
  cover_color: GRADIENTS[0], destination_emoji: '🌍', notes: '',
};

export default function TripFormModal({ isOpen, onClose, onSubmit, initialData }) {
  const [form, setForm] = useState(initialData || DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Trip name is required';
    if (!form.destination.trim()) e.destination = 'Destination is required';
    return e;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await onSubmit({ ...form, budget: form.budget ? Number(form.budget) : 0 });
      setForm(DEFAULT_FORM);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? 'Edit Trip' : 'New Trip'} size="lg">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Cover color picker */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Cover Color</label>
          <div className="flex gap-2 flex-wrap">
            {GRADIENTS.map((g, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setForm(prev => ({ ...prev, cover_color: g }))}
                className={`w-8 h-8 rounded-lg transition-transform ${form.cover_color === g ? 'ring-2 ring-indigo-500 ring-offset-2 scale-110' : 'hover:scale-105'}`}
                style={{ background: g }}
              />
            ))}
          </div>
        </div>

        {/* Destination emoji */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Emoji</label>
          <div className="flex gap-2 flex-wrap">
            {EMOJIS.map(em => (
              <button
                key={em}
                type="button"
                onClick={() => setForm(prev => ({ ...prev, destination_emoji: em }))}
                className={`w-9 h-9 rounded-lg text-xl flex items-center justify-center transition-all ${form.destination_emoji === em ? 'bg-indigo-100 ring-2 ring-indigo-400 scale-110' : 'bg-gray-50 hover:bg-gray-100'}`}
              >
                {em}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Input label="Trip Name *" name="title" placeholder="Summer in Japan" value={form.title} onChange={handleChange} error={errors.title} />
          </div>
          <div className="col-span-2">
            <Input label="Destination *" name="destination" placeholder="Tokyo, Japan" value={form.destination} onChange={handleChange} error={errors.destination} />
          </div>
          <Input label="Start Date" name="start_date" type="date" value={form.start_date} onChange={handleChange} />
          <Input label="End Date" name="end_date" type="date" value={form.end_date} onChange={handleChange} />
          <Input label="Total Budget" name="budget" type="number" placeholder="2500" value={form.budget} onChange={handleChange} />
          <Select label="Currency" name="currency" value={form.currency} onChange={handleChange}
            options={['USD','EUR','GBP','JPY','INR','AUD','CAD','SGD'].map(c => ({ value: c, label: c }))} />
          <div className="col-span-2">
            <Select label="Status" name="status" value={form.status} onChange={handleChange}
              options={TRIP_STATUSES.map(s => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))} />
          </div>
          <div className="col-span-2">
            <Textarea label="Notes" name="notes" placeholder="Anything to remember..." value={form.notes} onChange={handleChange} />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
          <Button type="submit" loading={loading} className="flex-1">
            {initialData ? 'Save Changes' : 'Create Trip'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
