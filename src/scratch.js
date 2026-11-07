import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './db.js';
import { Task } from './models/Task.js';

await connectDB(process.env.MONGODB_URI);

const task = await Task.create({ title: '  Second Tasks  ' });
console.log(task.toObject());

try {
  await Task.create({ title: '   ' });
} catch (e) {
  console.log('Rejected:', e.message);
}

await mongoose.disconnect();