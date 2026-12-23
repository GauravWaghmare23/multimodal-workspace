
import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import errorHandler from "./middleware/error.middleware.js";
import connectDb from "./config/db.js";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import loginRouter from "./route/auth.route.js";

dotenv.config();

const app = express();

app.use(cookieParser());

const PORT = Number(process.env.PORT);
const NODE_ENV = process.env.NODE_ENV;

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    throw new Error("Invalid PORT configuration");
}
    
// Security middleware
app.use(helmet({
    crossOriginOpenerPolicy: {
        policy: "same-origin-allow-popups"
    }
}));

// CORS configuration
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Request parsing
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// HTTP request logging
if (NODE_ENV !== "test") {
    app.use(morgan(NODE_ENV === "production" ? "combined" : "dev"));
}

app.use("/api/v1/auth", loginRouter);

// Health check
app.get("/api/v1/auth/health", (req, res) => {
    res.status(200).json({
        success: true,
        status: "healthy",
        service: "auth-service",
        db_connection: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
        timestamp: new Date().toISOString()
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Centralized error handler
app.use(errorHandler);


// start server only after successful DB connection
const startServer = async () => {
    try {
        // Connect to MongoDB first
        await connectDb();

        // Start HTTP server only after successful DB connection
        const server = app.listen(PORT, () => {
            console.log(
                `Auth service running on port localhost:${PORT} (${NODE_ENV})`
            );
        });

        // Graceful shutdown
        const shutdown = (signal) => {
            console.log(
                `${signal} received. Shutting down Auth Service...`
            );

            server.close(async () => {
                console.log("HTTP server closed");

                try {
                    await mongoose.disconnect();
                    console.log("MongoDB disconnected");
                    process.exit(0);
                } catch (error) {
                    console.error("Database disconnection failed:", error);
                    process.exit(1);
                }
            });

            setTimeout(() => {
                console.error("Forced shutdown due to timeout");
                process.exit(1);
            }, 10000).unref();
        };

        process.once("SIGTERM", () => shutdown("SIGTERM"));
        process.once("SIGINT", () => shutdown("SIGINT"));

    } catch (error) {
        console.error("Failed to start Auth Service:", error);
        process.exit(1);
    }
};

startServer();