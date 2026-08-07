import mongoose from 'mongoose';

const hotelSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  chain: String,
  location: { type: String, required: true },
  city: { type: String, required: true },
  distance: Number,
  rating: { type: Number, default: 0 },
  reviews: { type: Number, default: 0 },
  price: { type: Number, required: true },
  originalPrice: Number,
  rooms: { type: Number, default: 0 },
  amenities: [String],
  description: String,
  propertyType: String,
  roomTypes: [String],
  tags: [String],
  image: String,
});

export default mongoose.model('Hotel', hotelSchema);
