import mongoose from 'mongoose';

const tourSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  destination: { type: String, required: true },
  category: String,
  description: String,
  difficulty: { type: String, enum: ['Easy', 'Moderate', 'Challenging'], default: 'Easy' },
  duration: { type: Number, required: true },
  groupSize: { type: String, enum: ['Small', 'Medium', 'Large'], default: 'Small' },
  departureTime: [String],
  meetingPoint: String,
  language: [String],
  price: { type: Number, required: true },
  originalPrice: Number,
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  highlights: [String],
  included: [String],
  image: String,
});

export default mongoose.model('Tour', tourSchema);
