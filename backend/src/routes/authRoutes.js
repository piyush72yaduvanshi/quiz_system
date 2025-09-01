import { Router } from "express";
import {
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
} from "../controllers/authController.js";
import { protect, requireEmailVerification } from "../middlewares/auth.js";

const router = Router();

router.route("/health").get(healthCheck);
router.route("/register").post(register);
router.route("/verify-email").post(verifyEmail);
router.route("/resend-otp").post(resendOTP);
router.route("/login").post(login);
router.route("/forgot-password").post(forgotPassword);
router.route("/reset-password/:resetToken").put(resetPassword);

router.route("/me").get(protect, getMe);
router.route("/logout").post(protect, logout);

router
    .route("/update-profile")
    .put(protect, requireEmailVerification, updateProfile);
router
    .route("/change-password")
    .put(protect, requireEmailVerification, changePassword);

export default router;
