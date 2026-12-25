import net from "net";
import mongoose from "mongoose";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";

const pingRedis = () =>
    new Promise((resolve) => {
        const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
        let host = "127.0.0.1";
        let port = 6379;
        try {
            const parsed = new URL(redisUrl);
            host = parsed.hostname || host;
            port = Number(parsed.port) || port;
        } catch {
            // fallback to defaults
        }

        const socket = new net.Socket();
        let settled = false;
        const done = (ok, detail) => {
            if (settled) return;
            settled = true;
            socket.destroy();
            resolve({ status: ok ? "up" : "down", detail });
        };

        socket.setTimeout(1500);
        socket.on("connect", () => socket.write("PING\r\n"));
        socket.on("data", (data) => {
            const str = data.toString();
            done(str.includes("PONG"), str.trim());
        });
        socket.on("timeout", () => done(false, "timeout"));
        socket.on("error", (err) => done(false, err.message));
        socket.connect(port, host);
    });

const checkHttp = async (url) => {
    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 1500);
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timer);
        return { status: res.ok ? "up" : "down", statusCode: res.status };
    } catch (err) {
        return { status: "down", detail: err.message };
    }
};

const healthCheck = asyncHandler(async (req, res) => {
    const mongoReady = mongoose.connection.readyState === 1;
    const [redis, minio, mailpit] = await Promise.all([
        pingRedis(),
        checkHttp(
            process.env.MINIO_HEALTH_URL ||
                "http://localhost:9000/minio/health/live",
        ),
        checkHttp(
            process.env.MAILPIT_HEALTH_URL || "http://localhost:8025/livez",
        ),
    ]);

    res.status(200).json(
        new ApiResponse(
            200,
            {
                message: "Server is running",
                services: {
                    mongodb: { status: mongoReady ? "up" : "down" },
                    redis,
                    mailpit,
                    minio,
                },
            },
            "Health check successful",
        ),
    );
});

export { healthCheck };
