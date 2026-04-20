import { createContext, useContext, useCallback, useReducer } from 'react';
import { tripsService } from '../services/trips';
import { useAuth } from './AuthContext';

const TripsContext = createContext(null);

const initialState = { trips: [], loading: false, error: null };

function reducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING': return { ...state, loading: action.payload };
    case 'SET_ERROR':   return { ...state, error: action.payload, loading: false };
    case 'SET_TRIPS':   return { ...state, trips: action.payload, loading: false, error: null };
    case 'ADD_TRIP':    return { ...state, trips: [action.payload, ...state.trips] };
    case 'UPDATE_TRIP': return {
      ...state,
      trips: state.trips.map(t => t.id === action.payload.id ? action.payload : t),
    };
    case 'DELETE_TRIP': return {
      ...state,
      trips: state.trips.filter(t => t.id !== action.payload),
    };
    default: return state;
  }
}

export function TripsProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { user } = useAuth();

  const fetchTrips = useCallback(async () => {
    if (!user) return;
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const data = await tripsService.getAll(user.id);
      dispatch({ type: 'SET_TRIPS', payload: data });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message });
    }
  }, [user]);

  const addTrip = useCallback(async (tripData) => {
    const trip = await tripsService.create({ ...tripData, user_id: user.id });
    dispatch({ type: 'ADD_TRIP', payload: trip });
    return trip;
  }, [user]);

  const updateTrip = useCallback(async (id, updates) => {
    const trip = await tripsService.update(id, updates);
    dispatch({ type: 'UPDATE_TRIP', payload: trip });
    return trip;
  }, []);

  const deleteTrip = useCallback(async (id) => {
    await tripsService.delete(id);
    dispatch({ type: 'DELETE_TRIP', payload: id });
  }, []);

  return (
    <TripsContext.Provider value={{ ...state, fetchTrips, addTrip, updateTrip, deleteTrip }}>
      {children}
    </TripsContext.Provider>
  );
}

export const useTrips = () => {
  const ctx = useContext(TripsContext);
  if (!ctx) throw new Error('useTrips must be used within TripsProvider');
  return ctx;
};
