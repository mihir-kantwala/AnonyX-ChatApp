import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { dbName: 'Annony-X' });
    console.log('mongoDB database is connected');
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

export default connectDB;
