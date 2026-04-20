import { useState } from 'react';
import { useDocuments } from '../../hooks';
import { Button, Modal, Input, Select, Textarea, Spinner, EmptyState } from '../ui';

const DOC_TYPES = [
  { value: 'passport',    label: '🛂 Passport',       icon: '🛂' },
  { value: 'visa',        label: '📋 Visa',            icon: '📋' },
  { value: 'flight',      label: '✈️ Flight Ticket',   icon: '✈️' },
  { value: 'hotel',       label: '🏨 Hotel Booking',   icon: '🏨' },
  { value: 'insurance',   label: '🏥 Insurance',       icon: '🏥' },
  { value: 'itinerary',   label: '🗺️ Itinerary',       icon: '🗺️' },
  { value: 'other',       label: '📄 Other',           icon: '📄' },
];

export default function DocumentsTab({ trip }) {
  const { docs, loading, addDoc, deleteDoc } = useDocuments(trip.id);
  const [showModal, setShowModal] = useState(false);

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Documents & Notes</h2>
        <Button onClick={() => setShowModal(true)}>+ Add Document</Button>
      </div>

      {docs.length === 0 ? (
        <EmptyState icon="📁" title="No documents yet"
          description="Store important travel info: confirmation numbers, visa details, hotel bookings."
          action={<Button onClick={() => setShowModal(true)}>Add First Document</Button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {docs.map(doc => <DocCard key={doc.id} doc={doc} onDelete={() => deleteDoc(doc.id)} />)}
        </div>
      )}

      {showModal && (
        <DocFormModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onSubmit={async (form) => { await addDoc(form); setShowModal(false); }}
        />
      )}
    </div>
  );
}

function DocCard({ doc, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const type = DOC_TYPES.find(t => t.value === doc.type) || DOC_TYPES[DOC_TYPES.length - 1];

  return (
    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-sm transition-all">
      <div className="flex items-start justify-between p-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl flex-shrink-0">{type.icon}</span>
          <div>
            <p className="font-semibold text-gray-900">{doc.title}</p>
            <p className="text-xs text-gray-500 capitalize mt-0.5">{doc.type}</p>
            {doc.reference_number && (
              <p className="text-xs font-mono bg-gray-100 text-gray-700 px-2 py-0.5 rounded mt-1 inline-block">
                Ref: {doc.reference_number}
              </p>
            )}
            {doc.expiry_date && (
              <p className="text-xs text-orange-600 mt-1">⏰ Expires: {doc.expiry_date}</p>
            )}
          </div>
        </div>
        <div className="flex gap-1">
          {doc.notes && (
            <button onClick={() => setExpanded(e => !e)} className="p-1.5 hover:bg-gray-100 rounded-lg text-sm text-gray-400 transition-colors">
              {expanded ? '🔼' : '🔽'}
            </button>
          )}
          <button onClick={onDelete} className="p-1.5 hover:bg-red-50 rounded-lg text-sm text-red-400 transition-colors">
            🗑️
          </button>
        </div>
      </div>
      {expanded && doc.notes && (
        <div className="px-4 pb-4 pt-0 border-t border-gray-50">
          <p className="text-sm text-gray-600 whitespace-pre-wrap">{doc.notes}</p>
        </div>
      )}
    </div>
  );
}

function DocFormModal({ isOpen, onClose, onSubmit }) {
  const [form, setForm] = useState({ title: '', type: 'other', reference_number: '', expiry_date: '', notes: '' });
  const [loading, setLoading] = useState(false);
  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try { await onSubmit(form); } finally { setLoading(false); }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Document">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input label="Title *" name="title" value={form.title} onChange={handleChange} required placeholder="Japan Visa Confirmation" />
        <Select label="Type" name="type" value={form.type} onChange={handleChange}
          options={DOC_TYPES.map(t => ({ value: t.value, label: t.label }))} />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Reference / Booking Number" name="reference_number" value={form.reference_number} onChange={handleChange} placeholder="ABC123" />
          <Input label="Expiry Date" name="expiry_date" type="date" value={form.expiry_date} onChange={handleChange} />
        </div>
        <Textarea label="Notes" name="notes" value={form.notes} onChange={handleChange} placeholder="Important details, instructions..." rows={4} />
        <div className="flex gap-3 pt-1">
          <Button type="button" variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
          <Button type="submit" loading={loading} className="flex-1">Save Document</Button>
        </div>
      </form>
    </Modal>
  );
}
