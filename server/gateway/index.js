import express from "express"
import dotenv from "dotenv"

dotenv.config();

const port = process.env.PORT;

const app = express();

app.get("/health", (req, res) => {
    res.send({
        status: "ok",
        message: "The gateway is healthy",
        timestamp: new Date()
    });
});

app.listen(port, () => {
    console.log(`Gateway is running on http://localhost:${port}`);
});