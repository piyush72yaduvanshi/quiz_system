import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import healthCheckRouter from "./routes/healthCheck.routes.js";
import authRoutes from "./routes/authRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import attemptRoutes from "./routes/attemptRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { notFound, errorHandler } from "./middlewares/error.middleware.js";

const app = express();
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(express.static("public"));
app.use(cookieParser());

const allowedOrigins = new Set(
    [
        ...(process.env.CORS_ORIGIN?.split(",") || []),
        ...(process.env.CLIENT_URL?.split(",") || []),
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:3000",
    ]
        .map((o) => o.trim().replace(/\/$/, ""))
        .filter(Boolean),
);

app.use(
    cors({
        origin(origin, callback) {
            if (!origin || allowedOrigins.has(origin.replace(/\/$/, ""))) {
                return callback(null, true);
            }
            if (
                process.env.NODE_ENV !== "production" &&
                /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
            ) {
                return callback(null, true);
            }
            return callback(new Error("Not allowed by CORS"));
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    }),
);

app.use("/api/v1/healthcheck", healthCheckRouter);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/quizzes", quizRoutes);
app.use("/api/v1/attempts", attemptRoutes);
app.use("/api/v1/admin", adminRoutes);

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "QuizMaster API is running",
        version: "1.0.0",
    });
});

app.use(notFound);
app.use(errorHandler);

export default app;
