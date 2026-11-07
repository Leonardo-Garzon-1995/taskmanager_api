import mongoose from 'mongoose';

export async function connectDB(uri) {
    if (!uri) throw new Error('MONGODB_URI is not defined');

    await mongoose.connect(uri, {dbName: 'taskmanager'});
    console.log(`Connected to database "${mongoose.connection.name}"`);
}