import mongoose from 'mongoose';

const flightSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  airline: { type: String, required: true },
  flightNo: { type: String, required: true },
  from: { type: String, required: true, uppercase: true },
  to: { type: String, required: true, uppercase: true },
  departure: { type: Date, required: true },
  arrival: { type: Date, required: true },
  duration: { type: Number, required: true },
  stops: { type: Number, default: 0 },
  price: { type: Number, required: true },
  seats: {
    economy: { type: Number, default: 0 },
    business: { type: Number, default: 0 },
  },
  amenities: [String],
  aircraft: String,
});

export default mongoose.model('Flight', flightSchema);
