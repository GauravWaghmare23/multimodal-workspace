import express from "express";
import dotenv from "dotenv";
import proxy from "express-http-proxy";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

dotenv.config();

const app = express();

const PORT = Number(process.env.PORT);
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL;
const NODE_ENV = process.env.NODE_ENV;

// Validate environment variables
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    throw new Error("Invalid PORT configuration");
}

if (!AUTH_SERVICE_URL) {
    throw new Error("AUTH_SERVICE_URL is not configured");
}

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// HTTP logging
if (NODE_ENV !== "test") {
    app.use(morgan(NODE_ENV === "production" ? "combined" : "dev"));
}

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        status: "healthy",
        service: "api-gateway",
        timestamp: new Date().toISOString()
    });
});

// Auth service proxy
app.use("/auth", proxy(AUTH_SERVICE_URL, {
        proxyReqPathResolver: (req) => {
            return `/api/v1/auth${req.url}`;
        }
    })
);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`API Gateway running on http://localhost:${PORT}`);
});