import { Router } from "express";
import {
    getOverview,
    getUsers,
    updateUserRole,
    updateUserStatus,
} from "../controllers/adminController.js";
import { protect, authorize } from "../middlewares/auth.js";

const router = Router();

router.use(protect, authorize("admin"));

router.get("/overview", getOverview);
router.get("/users", getUsers);
router.patch("/users/:id/role", updateUserRole);
router.patch("/users/:id/status", updateUserStatus);

export default router;
