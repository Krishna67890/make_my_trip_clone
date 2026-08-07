import mongoose from 'mongoose';

const trainSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  number: { type: String, required: true },
  type: String,
  from: { type: String, required: true, uppercase: true },
  to: { type: String, required: true, uppercase: true },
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
