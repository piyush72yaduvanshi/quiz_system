import { Router } from "express";
import {
    getQuizzes,
    getCategories,
    getQuizById,
    createQuiz,
    updateQuiz,
    togglePublishQuiz,
    deleteQuiz,
    getQuizLeaderboard,
    getQuizAnalytics,
} from "../controllers/quizController.js";
import { protect, authorize } from "../middlewares/auth.js";

const router = Router();

router.use(protect);

router.get("/", getQuizzes);
router.get("/categories", getCategories);
router.get("/:id", getQuizById);
router.get("/:id/leaderboard", getQuizLeaderboard);

router.post("/", authorize("mentor", "admin"), createQuiz);
router.put("/:id", authorize("mentor", "admin"), updateQuiz);
router.patch("/:id/publish", authorize("mentor", "admin"), togglePublishQuiz);
router.delete("/:id", authorize("mentor", "admin"), deleteQuiz);
router.get("/:id/analytics", authorize("mentor", "admin"), getQuizAnalytics);

export default router;
