import mongoose from 'mongoose';

const trainSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  number: { type: String, required: true },
  type: String,
  from: { type: String, required: true, uppercase: true },
  to: { type: String, required: true, uppercase: true },
  fromStation: { type: String, required: true },
  toStation: { type: String, required: true },
  operator: { type: String, default: 'Indian Railways' },
  status: { type: String, default: 'On Time' },
  seats: {
    available: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
  },
  departureTime: { type: String, required: true },
  arrivalTime: { type: String, required: true },
  duration: { type: Number, required: true },
  fare: { type: Number, required: true },
  classes: [
    {
      _id: false,
      type: { type: String, required: true },
      availability: String,
      fare: Number,
    },
  ],
});

export default mongoose.model('Train', trainSchema);
