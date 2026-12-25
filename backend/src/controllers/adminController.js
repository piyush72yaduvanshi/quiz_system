import { User } from "../models/user.js";
import { Quiz } from "../models/quiz.js";
import { Attempt } from "../models/attempt.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";

// GET /api/v1/admin/overview
const getOverview = asyncHandler(async (req, res) => {
    const [totalUsers, students, mentors, admins, totalQuizzes, publishedQuizzes, totalAttempts] =
        await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: "user" }),
            User.countDocuments({ role: "mentor" }),
            User.countDocuments({ role: "admin" }),
            Quiz.countDocuments(),
            Quiz.countDocuments({ isPublished: true }),
            Attempt.countDocuments({
                status: { $in: ["submitted", "auto-submitted"] },
            }),
        ]);

    res.status(200).json(
        new ApiResponse(
            200,
            {
                totalUsers,
                students,
                mentors,
                admins,
                totalQuizzes,
                publishedQuizzes,
                totalAttempts,
            },
            "Admin overview fetched",
        ),
    );
});

// GET /api/v1/admin/users
const getUsers = asyncHandler(async (req, res) => {
    const { search = "", role = "" } = req.query;
    const filter = {};

    if (role && ["user", "mentor", "admin"].includes(role)) {
        filter.role = role;
    }

    if (search.trim()) {
        const regex = new RegExp(search.trim(), "i");
        filter.$or = [{ name: regex }, { email: regex }];
    }

    const users = await User.find(filter).sort({ createdAt: -1 });
    res.status(200).json(
        new ApiResponse(200, { users }, "Users fetched successfully"),
    );
});

// PATCH /api/v1/admin/users/:id/role
const updateUserRole = asyncHandler(async (req, res) => {
    const { role } = req.body;
    if (!["user", "mentor", "admin"].includes(role)) {
        throw new ApiError(400, "Invalid role. Must be user, mentor, or admin");
    }

    if (req.params.id === req.user._id.toString() && role !== "admin") {
        throw new ApiError(400, "You cannot remove your own admin role");
    }

    const user = await User.findByIdAndUpdate(
        req.params.id,
        { role },
        { new: true },
    );
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    res.status(200).json(
        new ApiResponse(200, { user }, "User role updated successfully"),
    );
});

// PATCH /api/v1/admin/users/:id/status
const updateUserStatus = asyncHandler(async (req, res) => {
    const { isActive } = req.body;
    if (typeof isActive !== "boolean") {
        throw new ApiError(400, "isActive boolean is required");
    }

    if (req.params.id === req.user._id.toString() && !isActive) {
        throw new ApiError(400, "You cannot deactivate your own account");
    }

    const user = await User.findByIdAndUpdate(
        req.params.id,
        { isActive },
        { new: true },
    );
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    res.status(200).json(
        new ApiResponse(
            200,
            { user },
            isActive ? "User activated" : "User deactivated",
        ),
    );
});

export { getOverview, getUsers, updateUserRole, updateUserStatus };
