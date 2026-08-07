import dotenv from 'dotenv';
import mongoose from 'mongoose';

import connectDB from '../config/db.js';
import Flight from '../models/Flight.js';
import Hotel from '../models/Hotel.js';
import Train from '../models/Train.js';
import Bus from '../models/Bus.js';
import Tour from '../models/Tour.js';
import User from '../models/User.js';
import { flights, hotels, trains, buses, tours } from './data.js';

dotenv.config();

const DEMO_USER = {
  name: 'Demo Traveller',
  email: 'demo@makemytrip.test',
  password: 'demo12345',
  phone: '+91 90000 00000',
  loyaltyPoints: 1250,
};

const replaceAll = async (Model, documents) => {
  await Model.deleteMany({});
  await Model.insertMany(documents);
  console.log(`${Model.modelName}: ${documents.length}`);
};

await connectDB();

await replaceAll(Flight, flights);
await replaceAll(Hotel, hotels);
await replaceAll(Train, trains);
await replaceAll(Bus, buses);
await replaceAll(Tour, tours);

await User.deleteOne({ email: DEMO_USER.email });
await User.create(DEMO_USER);
console.log(`Demo user: ${DEMO_USER.email} / ${DEMO_USER.password}`);

await mongoose.disconnect();
