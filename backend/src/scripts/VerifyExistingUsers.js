
import "dotenv/config";
import mongoose from "mongoose";

const migrateUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const result = await mongoose.connection
      .collection("users")
      .updateMany(
        {},
        {
          $set: {
            isEmailVerified: true,
            isActive: true,
          },
        }
      );

    console.log(`Updated existing accounts: ${result.modifiedCount}`);
  } catch (error) {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

migrateUsers();
