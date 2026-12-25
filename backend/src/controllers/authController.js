import jwt from "jsonwebtoken";
import crypto from "crypto";
import { User } from "../models/user.js";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import {
    sendOTPEmail,
    sendWelcomeEmail,
    sendPasswordResetEmail,
} from "../utils/emailService.js";

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });
};

const sendTokenResponse = (user, statusCode, res, message) => {
    const token = generateToken(user._id);
    const cookieExpireDays = Number(process.env.JWT_COOKIE_EXPIRE) || 7;

    const options = {
        expires: new Date(Date.now() + cookieExpireDays * 24 * 60 * 60 * 1000),
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    };

    res.status(statusCode)
        .cookie("token", token, options)
        .json(new ApiResponse(statusCode, { user, token }, message));
};

const register = asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
        throw new ApiError(400, "Name, email, and password are required");
    }

    if (password.length < 6) {
        throw new ApiError(400, "Password must be at least 6 characters long");
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
        throw new ApiError(400, "User already exists with this email");
    }

    // Never allow public self-registration as admin
    const safeRole = role === "mentor" ? "mentor" : "user";

    const user = await User.create({
        name,
        email,
        password,
        role: safeRole,
    });

    const otp = user.generateOTP();
    await user.save();

    let emailSent = true;
    try {
        await sendOTPEmail(user.email, user.name, otp);
    } catch (error) {
        emailSent = false;
        console.error(
            `[DEV OTP FALLBACK] SMTP failed for ${user.email}. OTP: ${otp} | Reason: ${error.message}`,
        );
    }

    res.status(201).json(
        new ApiResponse(
            201,
            {
                userId: user._id,
                email: user.email,
                needsEmailVerification: true,
                emailSent,
            },
            emailSent
                ? "User registered successfully. Please verify your email with the OTP sent."
                : "User registered successfully. Email delivery failed—check server logs for your OTP.",
        ),
    );
});

const verifyEmail = asyncHandler(async (req, res) => {
    const { email, otp } = req.body;

    if (!email || !otp) {
        throw new ApiError(400, "Email and OTP are required");
    }

    const user = await User.findOne({ email });
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (user.isEmailVerified) {
        throw new ApiError(400, "Email is already verified");
    }

    if (user.otpAttempts >= 5) {
        throw new ApiError(
            429,
            "Too many OTP attempts. Please request a new OTP.",
        );
    }

    if (!user.verifyOTP(otp)) {
        user.otpAttempts += 1;
        await user.save();
        throw new ApiError(
            400,
            `Invalid or expired OTP. ${5 - user.otpAttempts} attempts left.`,
        );
    }

    user.isEmailVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    user.otpAttempts = 0;
    await user.save();

    try {
        await sendWelcomeEmail(user.email, user.name);
    } catch (error) {
        console.error(
            `[EMAIL WARNING] Welcome email failed for ${user.email}: ${error.message}`,
        );
    }

    sendTokenResponse(user, 200, res, "Email verified successfully");
});

const resendOTP = asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!email) {
        throw new ApiError(400, "Email is required");
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (user.isEmailVerified) {
        throw new ApiError(400, "Email is already verified");
    }

    const otp = user.generateOTP();
    await user.save();

    try {
        await sendOTPEmail(user.email, user.name, otp);
    } catch (error) {
        console.error(
            `[DEV OTP FALLBACK] SMTP failed for ${user.email}. OTP: ${otp} | Reason: ${error.message}`,
        );
    }

    res.status(200).json(
        new ApiResponse(200, { email: user.email }, "OTP sent successfully"),
    );
});

const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        throw new ApiError(400, "Email and password are required");
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
        throw new ApiError(401, "Invalid email or password");
    }

    if (user.isLocked()) {
        throw new ApiError(
            423,
            "Account temporarily locked due to too many failed login attempts",
        );
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
        await user.incLoginAttempts();
        throw new ApiError(401, "Invalid email or password");
    }

    if (!user.isActive) {
        throw new ApiError(401, "Your account has been deactivated");
    }

    if (!user.isEmailVerified) {
        const otp = user.generateOTP();
        await user.save();
        try {
            await sendOTPEmail(user.email, user.name, otp);
        } catch (error) {
            console.error(
                `[DEV OTP FALLBACK] SMTP failed for ${user.email}. OTP: ${otp} | Reason: ${error.message}`,
            );
        }

        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    userId: user._id,
                    email: user.email,
                    needsEmailVerification: true,
                },
                "Please verify your email. OTP sent to your email.",
            ),
        );
    }

    if (user.loginAttempts > 0) {
        await user.resetLoginAttempts();
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    sendTokenResponse(user, 200, res, "Login successful");
});

const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!email) {
        throw new ApiError(400, "Email is required");
    }

    const user = await User.findOne({ email });
    if (!user) {
        throw new ApiError(404, "User not found with this email");
    }

    const resetToken = user.generatePasswordResetToken();
    await user.save({ validateBeforeSave: false });

    try {
        await sendPasswordResetEmail(user.email, user.name, resetToken);
    } catch (error) {
        console.error(
            `[DEV RESET FALLBACK] SMTP failed for ${user.email}. Token: ${resetToken} | Reason: ${error.message}`,
        );
    }

    res.status(200).json(
        new ApiResponse(200, null, "Password reset email sent successfully"),
    );
});

const resetPassword = asyncHandler(async (req, res) => {
    const { password } = req.body;
    const { resetToken } = req.params;

    if (!password) {
        throw new ApiError(400, "Password is required");
    }

    if (!resetToken) {
        throw new ApiError(400, "Reset token is required");
    }
    const resetPasswordToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    const user = await User.findOne({
        passwordResetToken: resetPasswordToken,
        passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) {
        throw new ApiError(400, "Invalid or expired reset token");
    }

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.loginAttempts = undefined;
    user.lockUntil = undefined;
    await user.save();

    sendTokenResponse(user, 200, res, "Password reset successful");
});

const getMe = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id);
    res.status(200).json(
        new ApiResponse(200, { user }, "User fetched successfully"),
    );
});

const updateProfile = asyncHandler(async (req, res) => {
    const { name } = req.body;
    const allowedFields = { name };

    const user = await User.findByIdAndUpdate(req.user.id, allowedFields, {
        new: true,
        runValidators: true,
    });

    res.status(200).json(
        new ApiResponse(200, { user }, "Profile updated successfully"),
    );
});

const changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        throw new ApiError(
            400,
            "Current password and new password are required",
        );
    }

    const user = await User.findById(req.user.id).select("+password");

    if (!(await user.comparePassword(currentPassword))) {
        throw new ApiError(400, "Current password is incorrect");
    }

    if (currentPassword === newPassword) {
        throw new ApiError(
            400,
            "New password must be different from current password",
        );
    }

    user.password = newPassword;
    await user.save();

    sendTokenResponse(user, 200, res, "Password changed successfully");
});

const logout = asyncHandler(async (req, res) => {
    res.status(200)
        .clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        })
        .json(new ApiResponse(200, null, "Logged out successfully"));
});

const healthCheck = asyncHandler(async (req, res) => {
    res.status(200).json(
        new ApiResponse(
            200,
            { message: "Auth service is running" },
            "Health check successful",
        ),
    );
});

export {
    register,
    verifyEmail,
    resendOTP,
    login,
    forgotPassword,
    resetPassword,
    getMe,
    updateProfile,
    changePassword,
    logout,
    healthCheck,
};
