import { useState, useCallback } from 'react';
import { useItinerary } from '../../hooks';
import { Button, Modal, Input, Select, Textarea, Spinner, EmptyState } from '../ui';
import { ACTIVITY_TYPES, ACTIVITY_ICONS, tripDuration } from '../../utils';

export default function ItineraryTab({ trip }) {
  const { byDay, loading, addItem, updateItem, deleteItem } = useItinerary(trip.id);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const duration = tripDuration(trip.start_date, trip.end_date);
  const days = duration > 0 ? Array.from({ length: duration }, (_, i) => i + 1) : [1, 2, 3];

  const handleOpen = useCallback((day = 1, item = null) => {
    setEditing(item ? item : { day, time: '', title: '', description: '', type: 'sightseeing', location: '' });
    setShowModal(true);
  }, []);

  const handleSubmit = async (form) => {
    if (editing?.id) { await updateItem(editing.id, form); }
    else { await addItem(form); }
    setShowModal(false);
    setEditing(null);
  };

  if (loading) return <Spinner />;

  const allEmpty = Object.keys(byDay).length === 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Itinerary</h2>
        <Button onClick={() => handleOpen(1)}>+ Add Activity</Button>
      </div>

      {allEmpty ? (
        <EmptyState icon="📋" title="Itinerary is empty" description="Start building your day-by-day plan."
          action={<Button onClick={() => handleOpen(1)}>Add First Activity</Button>} />
      ) : (
        <div className="space-y-6">
          {days.map(day => (
            <DayColumn
              key={day}
              day={day}
              items={byDay[day] || []}
              onAdd={() => handleOpen(day)}
              onEdit={item => handleOpen(day, item)}
              onDelete={deleteItem}
            />
          ))}
        </div>
      )}

      {showModal && editing && (
        <ItineraryItemModal
          isOpen={showModal}
          onClose={() => { setShowModal(false); setEditing(null); }}
          initialData={editing}
          onSubmit={handleSubmit}
          maxDays={Math.max(duration, 7)}
        />
      )}
    </div>
  );
}

function DayColumn({ day, items, onAdd, onEdit, onDelete }) {
  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <div className="flex items-center justify-center w-8 h-8 bg-indigo-600 text-white rounded-full text-sm font-bold flex-shrink-0">
          {day}
        </div>
        <h3 className="font-semibold text-gray-800">Day {day}</h3>
        <div className="flex-1 h-px bg-gray-200" />
        <button onClick={onAdd} className="text-xs text-indigo-600 hover:underline font-medium">+ Add</button>
      </div>

      {items.length === 0 ? (
        <div
          onClick={onAdd}
          className="ml-11 border-2 border-dashed border-gray-200 rounded-xl p-4 text-center text-sm text-gray-400 hover:border-indigo-300 hover:text-indigo-400 cursor-pointer transition-colors"
        >
          Click to add activities
        </div>
      ) : (
        <div className="ml-11 space-y-2">
          {items.map(item => (
            <ActivityItem key={item.id} item={item} onEdit={() => onEdit(item)} onDelete={() => onDelete(item.id)} />
          ))}
        </div>
      )}
    </div>
  );
}

function ActivityItem({ item, onEdit, onDelete }) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl p-3 flex items-start gap-3 group hover:shadow-sm transition-all">
      <span className="text-xl mt-0.5 flex-shrink-0">{ACTIVITY_ICONS[item.type] || '📍'}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-medium text-gray-900 text-sm truncate">{item.title}</p>
            {item.time && <p className="text-xs text-indigo-600 font-medium mt-0.5">🕐 {item.time}</p>}
            {item.location && <p className="text-xs text-gray-500 mt-0.5">📍 {item.location}</p>}
            {item.description && <p className="text-xs text-gray-400 mt-1 line-clamp-2">{item.description}</p>}
          </div>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
            <button onClick={onEdit} className="p-1 hover:bg-gray-100 rounded text-xs text-gray-500">✏️</button>
            <button onClick={onDelete} className="p-1 hover:bg-red-50 rounded text-xs text-red-400">🗑️</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ItineraryItemModal({ isOpen, onClose, initialData, onSubmit, maxDays }) {
  const [form, setForm] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try { await onSubmit(form); } finally { setLoading(false); }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData?.id ? 'Edit Activity' : 'Add Activity'}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input label="Activity Title *" name="title" value={form.title} onChange={handleChange} required placeholder="Visit Senso-ji Temple" />
        <div className="grid grid-cols-2 gap-4">
          <Select label="Type" name="type" value={form.type} onChange={handleChange}
            options={ACTIVITY_TYPES.map(t => ({ value: t, label: ACTIVITY_ICONS[t] + ' ' + t.charAt(0).toUpperCase() + t.slice(1) }))} />
          <Select label="Day" name="day" value={String(form.day)} onChange={e => setForm(p => ({ ...p, day: Number(e.target.value) }))}
            options={Array.from({ length: maxDays }, (_, i) => ({ value: String(i+1), label: `Day ${i+1}` }))} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Time" name="time" type="time" value={form.time} onChange={handleChange} />
          <Input label="Location" name="location" value={form.location} onChange={handleChange} placeholder="Asakusa, Tokyo" />
        </div>
        <Textarea label="Notes" name="description" value={form.description} onChange={handleChange} placeholder="Additional details..." />
        <div className="flex gap-3 pt-1">
          <Button type="button" variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
          <Button type="submit" loading={loading} className="flex-1">Save</Button>
        </div>
      </form>
    </Modal>
  );
}
