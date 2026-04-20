import { useNavigate } from 'react-router-dom';
import { Card, Badge } from '../ui';
import { formatDate, tripDuration, formatCurrency, STATUS_COLORS } from '../../utils';

const STATUS_BADGE_COLOR = {
  planning:  'yellow',
  upcoming:  'blue',
  ongoing:   'green',
  completed: 'gray',
};

export default function TripCard({ trip, onDelete }) {
  const navigate = useNavigate();
  const duration = tripDuration(trip.start_date, trip.end_date);
  const statusStyle = STATUS_COLORS[trip.status] || STATUS_COLORS.planning;

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`Delete "${trip.title}"?`)) onDelete(trip.id);
  };

  return (
    <Card hover onClick={() => navigate(`/trips/${trip.id}`)} className="overflow-hidden group">
      {/* Cover image / gradient */}
      <div
        className="h-36 relative"
        style={{ background: trip.cover_color || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <div className="absolute top-3 left-3">
          <Badge color={STATUS_BADGE_COLOR[trip.status] || 'gray'}>
            <span className="w-1.5 h-1.5 rounded-full mr-1.5 inline-block" style={{ backgroundColor: statusStyle.dot }} />
            {trip.status}
          </Badge>
        </div>
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleDelete}
            className="p-1.5 bg-white/90 hover:bg-white rounded-lg text-red-500 text-xs transition-colors"
          >
            🗑️
          </button>
        </div>
        {/* Destination emoji */}
        <div className="absolute bottom-3 left-3 text-2xl">{trip.destination_emoji || '🌍'}</div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-bold text-gray-900 mb-0.5 truncate">{trip.title}</h3>
        <p className="text-sm text-gray-500 mb-3 flex items-center gap-1">
          <span>📍</span> {trip.destination}
        </p>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <span>📅</span>
            {formatDate(trip.start_date)} → {formatDate(trip.end_date)}
          </span>
          {duration > 0 && (
            <span className="font-medium text-indigo-600">{duration}d</span>
          )}
        </div>
        {trip.budget > 0 && (
          <div className="mt-2 pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="text-gray-500">Budget</span>
            <span className="font-semibold text-gray-700">{formatCurrency(trip.budget, trip.currency || 'USD')}</span>
          </div>
        )}
      </div>
    </Card>
  );
}
