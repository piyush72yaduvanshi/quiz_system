import { Router } from "express";
import {
    startAttempt,
    getAttempt,
    saveAnswer,
    submitAttempt,
    getMyAttempts,
    getDashboardStats,
} from "../controllers/attemptController.js";
import { protect } from "../middlewares/auth.js";

const router = Router();

router.use(protect);

router.get("/my", getMyAttempts);
router.get("/dashboard-stats", getDashboardStats);
router.post("/start/:quizId", startAttempt);
router.get("/:attemptId", getAttempt);
router.patch("/:attemptId/answer", saveAnswer);
router.post("/:attemptId/submit", submitAttempt);

export default router;
