import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import connectDB from './config/db.js';
import authRoutes from './Routes/authRoutes.js';
import bookingRoutes from './Routes/bookingRoutes.js';
import { inventoryRoutes } from './Routes/inventoryRoutes.js';
import Flight from './models/Flight.js';
import Hotel from './models/Hotel.js';
import Train from './models/Train.js';
import Bus from './models/Bus.js';
import Tour from './models/Tour.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static('uploads'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/flights', inventoryRoutes(Flight, ['from', 'to', 'airline']));
app.use('/api/hotels', inventoryRoutes(Hotel, ['city', 'location', 'name', 'chain']));
app.use('/api/trains', inventoryRoutes(Train, ['from', 'to', 'type']));
app.use('/api/buses', inventoryRoutes(Bus, ['from', 'to', 'operator']));
app.use('/api/tours', inventoryRoutes(Tour, ['destination', 'category', 'title']));

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

connectDB()
  .then(() => app.listen(port, () => console.log(`Server listening on http://localhost:${port}`)))
  .catch((err) => {
    console.error('Failed to start:', err.message);
    process.exit(1);
  });
