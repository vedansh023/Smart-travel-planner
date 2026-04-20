import { format, differenceInDays, parseISO } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return '';
  try { return format(parseISO(date), 'MMM d, yyyy'); } catch { return date; }
};

export const formatCurrency = (amount, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);

export const tripDuration = (startDate, endDate) => {
  if (!startDate || !endDate) return 0;
  return differenceInDays(parseISO(endDate), parseISO(startDate)) + 1;
};

export const CATEGORY_COLORS = {
  flights:       '#6366f1',
  accommodation: '#f59e0b',
  food:          '#10b981',
  transport:     '#3b82f6',
  activities:    '#ec4899',
  shopping:      '#8b5cf6',
  other:         '#6b7280',
};

export const BUDGET_CATEGORIES = [
  'flights', 'accommodation', 'food', 'transport', 'activities', 'shopping', 'other',
];

export const TRIP_STATUSES = ['planning', 'upcoming', 'ongoing', 'completed'];

export const STATUS_COLORS = {
  planning:  { bg: '#fef3c7', text: '#92400e', dot: '#f59e0b' },
  upcoming:  { bg: '#dbeafe', text: '#1e40af', dot: '#3b82f6' },
  ongoing:   { bg: '#d1fae5', text: '#065f46', dot: '#10b981' },
  completed: { bg: '#f3f4f6', text: '#374151', dot: '#9ca3af' },
};

export const ACTIVITY_TYPES = [
  'sightseeing', 'food', 'transport', 'accommodation', 'activity', 'note',
];

export const ACTIVITY_ICONS = {
  sightseeing:   '🏛️',
  food:          '🍽️',
  transport:     '🚌',
  accommodation: '🏨',
  activity:      '🎯',
  note:          '📝',
};
