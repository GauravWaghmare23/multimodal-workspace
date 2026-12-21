
import ApiError from "../utils/ApiError.js";

const errorHandler = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;

    const response = {
        success: false,
        message: err.message || "Internal server error",
    };

    if (err instanceof ApiError && err.errors.length > 0) {
        response.errors = err.errors;
    }

    if (process.env.NODE_ENV !== "production") {
        response.stack = err.stack;
    }

    console.error({
        method: req.method,
        path: req.originalUrl,
        statusCode,
        message: err.message
    });
    
    res.status(statusCode).json(response);
};

export default errorHandler;
