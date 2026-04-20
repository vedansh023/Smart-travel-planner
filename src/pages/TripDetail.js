import { useState, useEffect, lazy, Suspense } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { tripsService } from '../services/trips';
import { useTrips } from '../context/TripsContext';
import TripFormModal from '../components/trips/TripFormModal';
import { Spinner, Badge, Button } from '../components/ui';
import { formatDate, tripDuration, formatCurrency, STATUS_COLORS } from '../utils';

const ItineraryTab = lazy(() => import('../components/itinerary/ItineraryTab'));
const BudgetTab = lazy(() => import('../components/budget/BudgetTab'));
const DocumentsTab = lazy(() => import('../components/itinerary/DocumentsTab'));

const TABS = ['Overview', 'Itinerary', 'Budget', 'Documents'];

const STATUS_BADGE_COLOR = { planning: 'yellow', upcoming: 'blue', ongoing: 'green', completed: 'gray' };

export default function TripDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { updateTrip } = useTrips();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Itinerary');
  const [showEdit, setShowEdit] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await tripsService.getById(id);
        setTrip(data);
      } catch {
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate]);

  const handleUpdate = async (data) => {
    const updated = await updateTrip(id, data);
    setTrip(updated);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner /></div>;
  if (!trip) return null;

  const duration = tripDuration(trip.start_date, trip.end_date);
  const statusStyle = STATUS_COLORS[trip.status] || STATUS_COLORS.planning;

  return (
    <div className="space-y-6">
      {/* Back */}
      <button onClick={() => navigate('/dashboard')} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors">
        <span>←</span> All Trips
      </button>

      {/* Hero */}
      <div className="relative rounded-3xl overflow-hidden" style={{ background: trip.cover_color || 'linear-gradient(135deg, #667eea, #764ba2)' }}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <div className="relative p-8 md:p-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="text-white">
            <div className="text-5xl mb-3">{trip.destination_emoji || '🌍'}</div>
            <h1 className="text-3xl font-bold">{trip.title}</h1>
            <p className="text-white/80 mt-1 flex items-center gap-1">📍 {trip.destination}</p>
            <div className="flex flex-wrap items-center gap-3 mt-3">
              <Badge color={STATUS_BADGE_COLOR[trip.status] || 'gray'}>
                <span className="w-1.5 h-1.5 rounded-full mr-1.5 inline-block" style={{ backgroundColor: statusStyle.dot }} />
                {trip.status}
              </Badge>
              {trip.start_date && <span className="text-sm text-white/80">📅 {formatDate(trip.start_date)} → {formatDate(trip.end_date)}</span>}
              {duration > 0 && <span className="text-sm text-white/80">⏱ {duration} days</span>}
            </div>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <Button variant="secondary" onClick={() => setShowEdit(true)} size="sm">✏️ Edit</Button>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: '📅', label: 'Duration', value: duration > 0 ? `${duration} days` : 'TBD' },
          { icon: '💰', label: 'Budget', value: trip.budget ? formatCurrency(trip.budget, trip.currency) : 'Not set' },
          { icon: '🏷️', label: 'Status', value: trip.status.charAt(0).toUpperCase() + trip.status.slice(1) },
          { icon: '🌐', label: 'Currency', value: trip.currency || 'USD' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-4">
            <div className="text-lg mb-1">{s.icon}</div>
            <div className="text-sm font-bold text-gray-900">{s.value}</div>
            <div className="text-xs text-gray-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Notes */}
      {trip.notes && (
        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
          <p className="text-sm font-medium text-amber-800 mb-1">📝 Notes</p>
          <p className="text-sm text-amber-700">{trip.notes}</p>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="flex border-b border-gray-100 overflow-x-auto">
          {TABS.filter(t => t !== 'Overview').map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-shrink-0 px-6 py-3.5 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-indigo-600 text-indigo-600 bg-indigo-50/50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="p-6">
          <Suspense fallback={<Spinner />}>
            {activeTab === 'Itinerary' && <ItineraryTab trip={trip} />}
            {activeTab === 'Budget' && <BudgetTab trip={trip} />}
            {activeTab === 'Documents' && <DocumentsTab trip={trip} />}
          </Suspense>
        </div>
      </div>

      {/* Edit modal */}
      {showEdit && (
        <TripFormModal
          isOpen={showEdit}
          onClose={() => setShowEdit(false)}
          onSubmit={handleUpdate}
          initialData={trip}
        />
      )}
    </div>
  );
}
