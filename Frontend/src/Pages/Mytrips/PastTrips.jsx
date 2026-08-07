import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { listBookings } from '../../Api/bookings.js';
import { tripImage } from '../../Data/tripImages.js';
import { useInView } from 'react-intersection-observer';
import './PastTrips.css';


const toTrip = (booking) => ({
  id: booking._id,
  destination: booking.itemSummary,
  date: booking.travelDate.slice(0, 10),
  duration: 1,
  image: tripImage(booking.type),
  rating: null,
  highlights: [],
  cost: booking.totalAmount,
  travelers: booking.passengers.length,
  review: '',
});

const usePastTrips = () => {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);

    listBookings()
      .then((bookings) =>
        setTrips(
          bookings
            .filter((booking) => booking.status === 'completed' || booking.travelDate.slice(0, 10) < today)
            .map(toTrip)
        )
      )
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return { trips, loading, error };
};

// Trip Card Component with animation on scroll
const TripCard = React.memo(({ trip, onSelect }) => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const handleClick = useCallback(() => {
    onSelect(trip);
  }, [onSelect, trip]);

  return (
    <div 
      ref={ref}
      className={`trip-card ${inView ? 'visible' : ''}`}
      onClick={handleClick}
    >
      <div className="trip-image">
        <img src={trip.image} alt={trip.destination} />
        <div className="trip-rating">
          <span className="star">★</span>
          {trip.rating}
        </div>
      </div>
      <div className="trip-content">
        <h3>{trip.destination}</h3>
        <div className="trip-details">
          <span className="trip-date">{new Date(trip.date).toLocaleDateString()}</span>
          <span className="trip-duration">{trip.duration} days</span>
        </div>
        <div className="trip-cost">₹{trip.cost}</div>
      </div>
    </div>
  );
});

// Modal Component for trip details
const TripModal = ({ trip, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        <div className="modal-header">
          <img src={trip.image} alt={trip.destination} />
          <h2>{trip.destination}</h2>
        </div>
        <div className="modal-body">
          <div className="trip-info">
            <div className="info-item">
              <span className="label">Date:</span>
              <span>{new Date(trip.date).toLocaleDateString()}</span>
            </div>
            <div className="info-item">
              <span className="label">Duration:</span>
              <span>{trip.duration} days</span>
            </div>
            <div className="info-item">
              <span className="label">Travelers:</span>
              <span>{trip.travelers}</span>
            </div>
            <div className="info-item">
              <span className="label">Total Cost:</span>
              <span>₹{trip.cost}</span>
            </div>
          </div>
          
          <div className="highlights-section">
            <h3>Trip Highlights</h3>
            <ul>
              {trip.highlights.map((highlight, index) => (
                <li key={index}>{highlight}</li>
              ))}
            </ul>
          </div>
          
          <div className="review-section">
            <h3>Your Review</h3>
            <p>{trip.review}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main PastTrips Component
const PastTrips = () => {
  const { trips, loading, error } = usePastTrips();
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [sortBy, setSortBy] = useState('date');
  const [filterYear, setFilterYear] = useState('all');

  // Get unique years for filter
  const years = useMemo(() => {
    const uniqueYears = [...new Set(trips.map(trip => new Date(trip.date).getFullYear()))];
    return uniqueYears.sort((a, b) => b - a);
  }, [trips]);

  // Filter and sort trips
  const filteredAndSortedTrips = useMemo(() => {
    let result = [...trips];
    
    // Filter by year
    if (filterYear !== 'all') {
      result = result.filter(trip => new Date(trip.date).getFullYear().toString() === filterYear);
    }
    
    // Sort trips
    switch (sortBy) {
      case 'date':
        result.sort((a, b) => new Date(b.date) - new Date(a.date));
        break;
      case 'cost':
        result.sort((a, b) => b.cost - a.cost);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'duration':
        result.sort((a, b) => b.duration - a.duration);
        break;
      default:
        break;
    }
    
    return result;
  }, [trips, sortBy, filterYear]);

  const handleSelectTrip = useCallback((trip) => {
    setSelectedTrip(trip);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedTrip(null);
  }, []);

  if (loading) {
    return (
      <div className="past-trips-container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="past-trips-container">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  return (
    <div className="past-trips-container">
      <header className="past-trips-header">
        <h1>Past Trips</h1>
        <p>Relive your favorite travel memories</p>
      </header>
      
      <div className="controls-section">
        <div className="filter-control">
          <label htmlFor="year-filter">Filter by Year:</label>
          <select 
            id="year-filter"
            value={filterYear} 
            onChange={(e) => setFilterYear(e.target.value)}
          >
            <option value="all">All Years</option>
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
        
        <div className="sort-control">
          <label htmlFor="sort-by">Sort by:</label>
          <select 
            id="sort-by"
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="date">Date (Newest First)</option>
            <option value="cost">Cost (Highest First)</option>
            <option value="rating">Rating (Highest First)</option>
            <option value="duration">Duration (Longest First)</option>
          </select>
        </div>
      </div>
      
      {filteredAndSortedTrips.length === 0 ? (
        <div className="no-trips-message">
          <h2>No past trips found</h2>
          <p>You don't have any trips matching your filters.</p>
        </div>
      ) : (
        <div className="trips-grid">
          {filteredAndSortedTrips.map(trip => (
            <TripCard 
              key={trip.id} 
              trip={trip} 
              onSelect={handleSelectTrip}
            />
          ))}
        </div>
      )}
      
      {selectedTrip && (
        <TripModal 
          trip={selectedTrip} 
          isOpen={!!selectedTrip} 
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default PastTrips;