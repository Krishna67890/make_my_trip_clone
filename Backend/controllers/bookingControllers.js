import crypto from 'node:crypto';
import Booking, { BOOKING_TYPES } from '../models/Booking.js';

const createReference = () => `MMT${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

export const listBookings = async (req, res) => {
  const filter = { user: req.userId };
  if (req.query.status) filter.status = req.query.status;

  const bookings = await Booking.find(filter).sort({ travelDate: -1 });
  res.json({ bookings });
};

export const getBooking = async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, user: req.userId });
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  res.json({ booking });
};

export const createBooking = async (req, res) => {
  const { type, itemCode, itemSummary, travelDate, passengers, totalAmount } = req.body;

  if (!BOOKING_TYPES.includes(type)) {
    return res.status(400).json({ message: `Type must be one of ${BOOKING_TYPES.join(', ')}` });
  }
  if (!itemCode || !itemSummary || !travelDate || totalAmount == null) {
    return res.status(400).json({ message: 'Missing booking details' });
  }

  const booking = await Booking.create({
    user: req.userId,
    reference: createReference(),
    type,
    itemCode,
    itemSummary,
    travelDate,
    passengers,
    totalAmount,
  });

  res.status(201).json({ booking });
};

export const cancelBooking = async (req, res) => {
  const booking = await Booking.findOneAndUpdate(
    { _id: req.params.id, user: req.userId, status: 'confirmed' },
    { status: 'cancelled' },
    { new: true }
  );

  if (!booking) return res.status(404).json({ message: 'No confirmed booking with that id' });
  res.json({ booking });
};
