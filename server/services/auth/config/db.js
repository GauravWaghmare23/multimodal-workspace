
import mongoose from "mongoose";

const connectDb = async () => {
    try {

        const MONGO_URI = process.env.MONGODB_URI;

        if (!MONGO_URI) {
            throw new Error("MONGODB_URI is not defined in environment variables");
        }

        // Avoid reconnecting if already connected
        if (mongoose.connection.readyState === 1) {
            console.log("MongoDB is already connected");
            return;
        }

        await mongoose.connect(MONGO_URI, {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
            maxPoolSize: 10,
            minPoolSize: 2,
        });

        console.log("MongoDB connected successfully");

    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
};

// Connection lifecycle monitoring
mongoose.connection.on("connected", () => {
    console.log("MongoDB connection established");
});

mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected");
});

mongoose.connection.on("error", (error) => {
    console.error("MongoDB connection error:", error.message);
});

export default connectDb;
