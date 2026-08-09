import mongoose from 'mongoose';

export const BOOKING_TYPES = ['flight', 'hotel', 'train', 'bus', 'tour'];

const passengerSchema = new mongoose.Schema(
  { name: String, age: Number, gender: String, seat: String },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    reference: { type: String, required: true, unique: true },
    type: { type: String, enum: BOOKING_TYPES, required: true },
    itemCode: { type: String, required: true },
    itemSummary: { type: String, required: true },
    travelDate: { type: Date, required: true },
    passengers: [passengerSchema],
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled', 'completed'],
      default: 'confirmed',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Booking', bookingSchema);
