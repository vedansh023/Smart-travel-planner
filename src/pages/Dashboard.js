import { useEffect, useState, useMemo } from 'react';
import { useTrips } from '../context/TripsContext';
import { useAuth } from '../context/AuthContext';
import TripCard from '../components/trips/TripCard';
import TripFormModal from '../components/trips/TripFormModal';
import { Button, Spinner, EmptyState } from '../components/ui';
import { TRIP_STATUSES } from '../utils';

export default function Dashboard() {
  const { user } = useAuth();
  const { trips, loading, error, fetchTrips, addTrip, deleteTrip } = useTrips();
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => { fetchTrips(); }, [fetchTrips]);

  const filtered = useMemo(() => {
    let list = trips;
    if (filter !== 'all') list = list.filter(t => t.status === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t =>
        t.title.toLowerCase().includes(q) || t.destination.toLowerCase().includes(q)
      );
    }
    return list;
  }, [trips, filter, search]);

  const stats = useMemo(() => ({
    total: trips.length,
    upcoming: trips.filter(t => t.status === 'upcoming').length,
    ongoing: trips.filter(t => t.status === 'ongoing').length,
    completed: trips.filter(t => t.status === 'completed').length,
  }), [trips]);

  const firstName = user?.user_metadata?.full_name?.split(' ')[0] || 'Traveler';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Hey, {firstName} 👋
          </h1>
          <p className="text-gray-500 mt-1">Plan your next adventure</p>
        </div>
        <Button onClick={() => setShowModal(true)} size="lg">
          <span>+</span> New Trip
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Trips',  value: stats.total,     bg: 'bg-indigo-50', text: 'text-indigo-700', icon: '🗺️' },
          { label: 'Upcoming',     value: stats.upcoming,  bg: 'bg-blue-50',   text: 'text-blue-700',   icon: '📅' },
          { label: 'Ongoing',      value: stats.ongoing,   bg: 'bg-green-50',  text: 'text-green-700',  icon: '✈️' },
          { label: 'Completed',    value: stats.completed, bg: 'bg-gray-50',   text: 'text-gray-700',   icon: '✅' },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-2xl p-5 flex flex-col gap-2`}>
            <span className="text-2xl">{s.icon}</span>
            <div>
              <div className={`text-2xl font-bold ${s.text}`}>{s.value}</div>
              <div className="text-sm text-gray-500">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search trips..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
        />
        <div className="flex gap-2 flex-wrap">
          <FilterBtn active={filter === 'all'} onClick={() => setFilter('all')}>All</FilterBtn>
          {TRIP_STATUSES.map(s => (
            <FilterBtn key={s} active={filter === s} onClick={() => setFilter(s)}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </FilterBtn>
          ))}
        </div>
      </div>

      {/* Trip Grid */}
      {loading ? (
        <Spinner />
      ) : error ? (
        <div className="p-4 bg-red-50 rounded-xl text-sm text-red-700">{error}</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="🌍"
          title={trips.length === 0 ? "No trips yet" : "No trips found"}
          description={trips.length === 0
            ? "Create your first trip to start planning your adventure!"
            : "Try adjusting your search or filters."}
          action={trips.length === 0 && (
            <Button onClick={() => setShowModal(true)}>Plan Your First Trip</Button>
          )}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map(trip => (
            <TripCard key={trip.id} trip={trip} onDelete={deleteTrip} />
          ))}
        </div>
      )}

      {/* Modal */}
      <TripFormModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={addTrip}
      />
    </div>
  );
}

function FilterBtn({ active, children, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${
        active ? 'bg-indigo-600 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
      }`}
    >
      {children}
    </button>
  );
}
