import mongoose from 'mongoose';

const busSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  operator: { type: String, required: true },
  type: String,
  from: { type: String, required: true },
  to: { type: String, required: true },
  departureTime: { type: String, required: true },
  arrivalTime: { type: String, required: true },
  duration: { type: Number, required: true },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  fare: { type: Number, required: true },
  amenities: [String],
  availableSeats: { type: Number, default: 0 },
});

export default mongoose.model('Bus', busSchema);
