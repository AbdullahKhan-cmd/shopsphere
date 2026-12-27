import mongoose from "mongoose";

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing in environment variables");
  }

  const connection = await mongoose.connect(
    process.env.MONGODB_URI
  );

  console.log(
    `MongoDB Connected: ${connection.connection.host}`
  );

  return connection;
};

export default connectDB;