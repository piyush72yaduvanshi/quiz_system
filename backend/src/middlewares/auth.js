import jwt from "jsonwebtoken";
import { User } from "../models/user.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";

export const protect = asyncHandler(async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer")
    ) {
        token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies.token) {
        token = req.cookies.token;
    }

    if (!token) {
        throw new ApiError(401, "Access denied. Please login to continue.");
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id);
        if (!user) {
            throw new ApiError(401, "Token is not valid. User not found.");
        }

        if (!user.isActive) {
            throw new ApiError(401, "User account is deactivated");
        }

        req.user = user;
        next();
    } catch (error) {
        throw new ApiError(401, "Invalid or expired token");
    }
});

export const requireEmailVerification = asyncHandler(async (req, res, next) => {
    if (!req.user.isEmailVerified) {
        throw new ApiError(
            403,
            "Please verify your email to access this resource",
        );
    }
    next();
});

export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            throw new ApiError(
                403,
                `Role '${req.user.role}' is not authorized to access this resource`,
            );
        }
        next();
    };
};
