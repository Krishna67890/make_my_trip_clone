// TrainResults.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSearch } from '../../Context/SearchContext';
import { useUser } from '../../Context/UserContext.jsx';
import { createBooking } from '../../Api/bookings.js';
import { trains as trainsApi } from '../../Api/inventory.js';
import './TrainResults.css';

const DEFAULT_SEARCH = {
  origin: 'Anywhere',
  destination: 'Anywhere',
  date: 'any date',
  passengers: 1,
};

const toView = (train) => ({
  id: train.code,
  name: train.name,
  number: train.number,
  departure: { time: train.departureTime, station: train.fromStation },
  arrival: { time: train.arrivalTime, station: train.toStation },
  duration: `${Math.floor(train.duration / 60)}h ${train.duration % 60}m`,
  price: train.fare,
  originalPrice: Math.round(train.fare * 1.2),
  discount: 17,
  class: train.classes[0]?.type,
  type: train.type,
  amenities: train.amenities ?? ['WiFi', 'Power Outlets', 'Food Service'],
  seats: train.seats,
  status: train.status,
  operator: train.operator,
});

const TrainResults = () => {
  const { searchData } = useSearch();
  const { user, isAuthenticated } = useUser();
  const searchParams = searchData ?? DEFAULT_SEARCH;
  const navigate = useNavigate();
  const [trains, setTrains] = useState([]);
  const [filteredTrains, setFilteredTrains] = useState([]);
  const [sortBy, setSortBy] = useState('departure');
  const [filters, setFilters] = useState({
    priceRange: [0, 6000],
    departureTime: { start: 0, end: 24 },
    arrivalTime: { start: 0, end: 24 },
    trainClass: [],
    trainType: [],
    amenities: []
  });
  const [loading, setLoading] = useState(true);
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [expandedTrain, setExpandedTrain] = useState(null);

  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    trainsApi
      .search({})
      .then((items) => {
        const views = items.map(toView);
        setTrains(views);
        setFilteredTrains(views);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [searchParams]);

  // Apply filters and sorting
  useEffect(() => {
    let result = [...trains];
    
    // Apply price filter
    result = result.filter(train => 
      train.price >= filters.priceRange[0] && train.price <= filters.priceRange[1]
    );
    
    // Apply departure time filter
    result = result.filter(train => {
      const departureHour = parseInt(train.departure.time.split(':')[0]);
      return departureHour >= filters.departureTime.start && departureHour <= filters.departureTime.end;
    });
    
    // Apply arrival time filter
    result = result.filter(train => {
      const arrivalHour = parseInt(train.arrival.time.split(':')[0]);
      return arrivalHour >= filters.arrivalTime.start && arrivalHour <= filters.arrivalTime.end;
    });
    
    // Apply class filter
    if (filters.trainClass.length > 0) {
      result = result.filter(train => filters.trainClass.includes(train.class));
    }
    
    // Apply type filter
    if (filters.trainType.length > 0) {
      result = result.filter(train => filters.trainType.includes(train.type));
    }
    
    // Apply amenities filter
    if (filters.amenities.length > 0) {
      result = result.filter(train => 
        filters.amenities.every(amenity => train.amenities.includes(amenity))
      );
    }
    
    // Apply sorting
    result.sort((a, b) => {
      if (sortBy === 'departure') {
        return a.departure.time.localeCompare(b.departure.time);
      }
      if (sortBy === 'arrival') {
        return a.arrival.time.localeCompare(b.arrival.time);
      }
      if (sortBy === 'duration') {
        return a.duration.localeCompare(b.duration);
      }
      if (sortBy === 'price') {
        return a.price - b.price;
      }
      return 0;
    });
    
    setFilteredTrains(result);
  }, [filters, sortBy, trains]);

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => {
      if (['trainClass', 'trainType', 'amenities'].includes(filterType)) {
        const items = [...prev[filterType]];
        const index = items.indexOf(value);
        
        if (index >= 0) {
          items.splice(index, 1);
        } else {
          items.push(value);
        }
        
        return { ...prev, [filterType]: items };
      }
      
      return { ...prev, [filterType]: value };
    });
  };

  const handlePriceRangeChange = (min, max) => {
    setFilters(prev => ({ ...prev, priceRange: [min, max] }));
  };

  const handleDepartureTimeChange = (start, end) => {
    setFilters(prev => ({ ...prev, departureTime: { start, end } }));
  };

  const handleArrivalTimeChange = (start, end) => {
    setFilters(prev => ({ ...prev, arrivalTime: { start, end } }));
  };

  const handleSortChange = (sortType) => {
    setSortBy(sortType);
  };

  const handleSelectTrain = (train) => {
    setSelectedTrain(train);
  };

  const handleExpandTrain = (trainId) => {
    setExpandedTrain(expandedTrain === trainId ? null : trainId);
  };

  const handleBookTrain = async (train) => {
    if (!isAuthenticated) return navigate('/auth/login');

    try {
      await createBooking({
        type: 'train',
        itemCode: train.id,
        itemSummary: `${train.name} (${train.number}) ${train.departure.station}-${train.arrival.station}`,
        travelDate: new Date().toISOString().slice(0, 10),
        totalAmount: train.price,
        passengers: [{ name: user.name }],
      });
      navigate('/my-trips/upcoming');
    } catch (err) {
      setError(err.message);
    }
  };

  const formatTimeRange = (start, end) => {
    return `${start}:00 - ${end}:00`;
  };

  const getSeatAvailabilityClass = (available, total) => {
    const percentage = (available / total) * 100;
    if (percentage > 50) return 'high';
    if (percentage > 20) return 'medium';
    return 'low';
  };

  if (error) {
    return <div className="error">Could not load trains: {error}</div>;
  }

  if (loading) {
    return <div className="loading">Searching for trains...</div>;
  }

  return (
    <div className="train-results">
      <div className="results-header">
        <h2>Trains from {searchParams.origin} to {searchParams.destination}</h2>
        <div className="results-summary">
          {filteredTrains.length} trains found · {searchParams.date} · {searchParams.passengers} passenger(s)
        </div>
        
        <div className="controls">
          <div className="sort-by">
            <label>Sort by:</label>
            <select value={sortBy} onChange={(e) => handleSortChange(e.target.value)}>
              <option value="departure">Departure Time</option>
              <option value="arrival">Arrival Time</option>
              <option value="duration">Duration</option>
              <option value="price">Price</option>
            </select>
          </div>
        </div>
      </div>

      <div className="results-container">
        <div className="filters-sidebar">
          <div className="filters-header">
            <h3>Filters</h3>
            <button className="clear-filters">Clear all</button>
          </div>
          
          <div className="filter-group">
            <h4>Price (USD)</h4>
            <div className="range-slider">
              <input 
                type="range" 
                min="0" 
                max="500" 
                step="10"
                value={filters.priceRange[1]} 
                onChange={(e) => handlePriceRangeChange(filters.priceRange[0], parseInt(e.target.value))}
                className="slider"
              />
              <div className="range-values">
                <span>₹{filters.priceRange[0]}</span>
                <span>₹{filters.priceRange[1]}</span>
              </div>
            </div>
          </div>
          
          <div className="filter-group">
            <h4>Departure Time</h4>
            <div className="time-range">
              <div className="time-options">
                {[
                  {label: 'Early Morning', start: 0, end: 6},
                  {label: 'Morning', start: 6, end: 12},
                  {label: 'Afternoon', start: 12, end: 18},
                  {label: 'Evening', start: 18, end: 24}
                ].map(time => (
                  <button 
                    key={time.label}
                    className={filters.departureTime.start === time.start ? 'active' : ''}
                    onClick={() => handleDepartureTimeChange(time.start, time.end)}
                  >
                    {time.label}
                  </button>
                ))}
              </div>
              <div className="custom-range">
                <span>Custom: {formatTimeRange(filters.departureTime.start, filters.departureTime.end)}</span>
              </div>
            </div>
          </div>
          
          <div className="filter-group">
            <h4>Arrival Time</h4>
            <div className="time-range">
              <div className="time-options">
                {[
                  {label: 'Morning', start: 0, end: 12},
                  {label: 'Afternoon', start: 12, end: 18},
                  {label: 'Evening', start: 18, end: 24}
                ].map(time => (
                  <button 
                    key={time.label}
                    className={filters.arrivalTime.start === time.start ? 'active' : ''}
                    onClick={() => handleArrivalTimeChange(time.start, time.end)}
                  >
                    {time.label}
                  </button>
                ))}
              </div>
              <div className="custom-range">
                <span>Custom: {formatTimeRange(filters.arrivalTime.start, filters.arrivalTime.end)}</span>
              </div>
            </div>
          </div>
          
          <div className="filter-group">
            <h4>Train Class</h4>
            <div className="checkbox-options">
              {['First Class', 'Business', 'Economy', 'Standard', 'Sleeper'].map(trainClass => (
                <label key={trainClass}>
                  <input 
                    type="checkbox" 
                    checked={filters.trainClass.includes(trainClass)} 
                    onChange={() => handleFilterChange('trainClass', trainClass)} 
                  />
                  {trainClass}
                </label>
              ))}
            </div>
          </div>
          
          <div className="filter-group">
            <h4>Train Type</h4>
            <div className="checkbox-options">
              {['Express', 'High Speed', 'Regional', 'Overnight', 'Scenic', 'Commuter'].map(trainType => (
                <label key={trainType}>
                  <input 
                    type="checkbox" 
                    checked={filters.trainType.includes(trainType)} 
                    onChange={() => handleFilterChange('trainType', trainType)} 
                  />
                  {trainType}
                </label>
              ))}
            </div>
          </div>
          
          <div className="filter-group">
            <h4>Amenities</h4>
            <div className="checkbox-options">
              {['WiFi', 'Power Outlets', 'Food Service', 'Air Conditioning', 'Entertainment', 'Private Cabin'].map(amenity => (
                <label key={amenity}>
                  <input 
                    type="checkbox" 
                    checked={filters.amenities.includes(amenity)} 
                    onChange={() => handleFilterChange('amenities', amenity)} 
                  />
                  {amenity}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="results-list">
          {filteredTrains.length === 0 ? (
            <div className="no-results">
              <h3>No trains match your filters</h3>
              <p>Try adjusting your filters to see more results</p>
            </div>
          ) : (
            filteredTrains.map(train => (
              <div key={train.id} className={`train-card ${selectedTrain?.id === train.id ? 'selected' : ''}`}>
                <div className="train-header">
                  <div className="train-name">
                    <h3>{train.name}</h3>
                    <span className="train-number">{train.number}</span>
                  </div>
                  <div className="train-operator">
                    {train.operator}
                  </div>
                  <div className="train-status">
                    <span className={`status ${train.status.toLowerCase().replace(' ', '-')}`}>
                      {train.status}
                    </span>
                  </div>
                </div>

                <div className="train-schedule">
                  <div className="departure">
                    <div className="time">{train.departure.time}</div>
                    <div className="station">{train.departure.station}</div>
                  </div>
                  
                  <div className="journey">
                    <div className="duration">{train.duration}</div>
                    <div className="route">
                      <div className="line"></div>
                      <div className="stops">Direct</div>
                    </div>
                  </div>
                  
                  <div className="arrival">
                    <div className="time">{train.arrival.time}</div>
                    <div className="station">{train.arrival.station}</div>
                  </div>
                </div>

                <div className="train-details">
                  <div className="train-class">
                    <span className="class">{train.class}</span>
                    <span className="type">{train.type}</span>
                  </div>
                  
                  <div className="amenities">
                    {train.amenities.slice(0, 3).map((amenity, index) => (
                      <span key={index} className="amenity">{amenity}</span>
                    ))}
                    {train.amenities.length > 3 && (
                      <span className="amenity-more">+{train.amenities.length - 3} more</span>
                    )}
                  </div>
                  
                  <div className="seats-availability">
                    <span className={`availability ${getSeatAvailabilityClass(train.seats.available, train.seats.total)}`}>
                      {train.seats.available} seats left
                    </span>
                  </div>
                </div>

                <div className="train-pricing">
                  <div className="price-info">
                    {train.originalPrice > train.price && (
                      <div className="original-price">₹{train.originalPrice}</div>
                    )}
                    <div className="final-price">₹{train.price}</div>
                    <div className="price-note">per passenger</div>
                  </div>
                  
                  <div className="train-actions">
                    <button 
                      className="view-details-btn"
                      onClick={() => handleExpandTrain(train.id)}
                    >
                      {expandedTrain === train.id ? 'Hide Details' : 'View Details'}
                    </button>
                    <button 
                      className="select-btn"
                      onClick={() => handleSelectTrain(train)}
                    >
                      {selectedTrain?.id === train.id ? 'Selected' : 'Select'}
                    </button>
                  </div>
                </div>

                {expandedTrain === train.id && (
                  <div className="train-details-expanded">
                    <div className="expanded-section">
                      <h4>All Amenities</h4>
                      <div className="amenities-list">
                        {train.amenities.map((amenity, index) => (
                          <div key={index} className="amenity-item">{amenity}</div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="expanded-section">
                      <h4>Seating Information</h4>
                      <div className="seating-info">
                        <div className="seat-map">
                          <div className="coach">
                            <div className="coach-label">Coach A</div>
                            <div className="seats">
                              {Array.from({ length: train.seats.total }, (_, i) => (
                                <div 
                                  key={i} 
                                  className={`seat ${i < train.seats.available ? 'available' : 'occupied'}`}
                                ></div>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="availability-detail">
                          <span className="available-count">{train.seats.available} seats available</span>
                          <span className="total-count">out of {train.seats.total}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="expanded-section">
                      <h4>Additional Information</h4>
                      <p>Check-in opens 60 minutes before departure. Please arrive at least 30 minutes before departure time.</p>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {selectedTrain && (
        <div className="selected-train-footer">
          <div className="selected-details">
            <div className="selected-info">
              <h4>{selectedTrain.name} ({selectedTrain.number})</h4>
              <div className="selected-meta">
                <span>{selectedTrain.departure.time} → {selectedTrain.arrival.time}</span> • 
                <span>{selectedTrain.duration}</span> • 
                <span>{selectedTrain.class}</span>
              </div>
            </div>
            <div className="selected-price">
              <span className="price">₹{selectedTrain.price}</span>
              <span className="per-passenger">per passenger</span>
            </div>
            <button 
              className="book-btn"
              onClick={() => handleBookTrain(selectedTrain)}
            >
              Book Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainResults;