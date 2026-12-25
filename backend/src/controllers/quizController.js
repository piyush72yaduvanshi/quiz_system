import { Quiz } from "../models/quiz.js";
import { Attempt } from "../models/attempt.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";

const validateQuestions = (questions = []) => {
    if (!Array.isArray(questions)) {
        throw new ApiError(400, "Questions must be an array");
    }

    return questions.map((q, idx) => {
        if (!q.questionText || !q.questionText.trim()) {
            throw new ApiError(400, `Question ${idx + 1} text is required`);
        }

        const type = ["mcq", "true-false", "multi-select"].includes(q.type)
            ? q.type
            : "mcq";

        let options = Array.isArray(q.options) ? q.options : [];
        if (type === "true-false" && options.length < 2) {
            options = [
                { text: "True", isCorrect: true },
                { text: "False", isCorrect: false },
            ];
        }

        if (options.length < 2) {
            throw new ApiError(
                400,
                `Question ${idx + 1} must have at least 2 options`,
            );
        }

        const sanitizedOptions = options.map((opt, optIdx) => {
            if (!opt.text || !opt.text.trim()) {
                throw new ApiError(
                    400,
                    `Question ${idx + 1}, option ${optIdx + 1} text is required`,
                );
            }
            return {
                ...(opt._id ? { _id: opt._id } : {}),
                text: opt.text.trim(),
                isCorrect: Boolean(opt.isCorrect),
            };
        });

        const correctCount = sanitizedOptions.filter((o) => o.isCorrect).length;
        if (correctCount === 0) {
            throw new ApiError(
                400,
                `Question ${idx + 1} must have at least one correct option`,
            );
        }

        if ((type === "mcq" || type === "true-false") && correctCount > 1) {
            throw new ApiError(
                400,
                `Question ${idx + 1} (${type}) can only have one correct option`,
            );
        }

        return {
            ...(q._id ? { _id: q._id } : {}),
            questionText: q.questionText.trim(),
            type,
            options: sanitizedOptions,
            points: Math.max(1, Math.min(100, Number(q.points) || 1)),
            explanation: (q.explanation || "").trim(),
        };
    });
};

const canManageQuiz = (quiz, user) => {
    if (!user) return false;
    if (user.role === "admin") return true;
    const ownerId = quiz.createdBy?._id || quiz.createdBy;
    if (
        user.role === "mentor" &&
        ownerId &&
        ownerId.toString() === user._id.toString()
    ) {
        return true;
    }
    return false;
};

const sanitizeQuizSummary = (quiz, extra = {}) => {
    const obj = quiz.toObject ? quiz.toObject() : quiz;
    const questions = obj.questions || [];
    const totalPoints = questions.reduce(
        (sum, q) => sum + (Number(q.points) || 1),
        0,
    );

    return {
        _id: obj._id,
        title: obj.title,
        description: obj.description,
        category: obj.category,
        difficulty: obj.difficulty,
        createdBy: obj.createdBy,
        timeLimitMinutes: obj.timeLimitMinutes,
        passingScore: obj.passingScore,
        maxAttempts: obj.maxAttempts,
        shuffleQuestions: obj.shuffleQuestions,
        shuffleOptions: obj.shuffleOptions,
        showAnswersAfterSubmit: obj.showAnswersAfterSubmit,
        isPublished: obj.isPublished,
        startsAt: obj.startsAt,
        endsAt: obj.endsAt,
        tags: obj.tags || [],
        totalQuestions: questions.length,
        totalPoints,
        createdAt: obj.createdAt,
        updatedAt: obj.updatedAt,
        ...extra,
    };
};

// GET /api/v1/quizzes
const getQuizzes = asyncHandler(async (req, res) => {
    const {
        search = "",
        category = "",
        difficulty = "",
        mine = "",
        status = "",
    } = req.query;

    const filter = {};

    if (mine === "true" && ["mentor", "admin"].includes(req.user.role)) {
        filter.createdBy = req.user._id;
    } else if (req.user.role === "user") {
        filter.isPublished = true;
    } else if (req.user.role === "mentor") {
        if (status === "published") {
            filter.isPublished = true;
        } else if (status === "draft") {
            filter.createdBy = req.user._id;
            filter.isPublished = false;
        } else {
            filter.$or = [{ isPublished: true }, { createdBy: req.user._id }];
        }
    } else if (req.user.role === "admin") {
        if (status === "published") filter.isPublished = true;
        if (status === "draft") filter.isPublished = false;
    }

    if (category && category !== "all") {
        filter.category = new RegExp(`^${category.trim()}$`, "i");
    }

    if (difficulty && ["easy", "medium", "hard"].includes(difficulty)) {
        filter.difficulty = difficulty;
    }

    if (search.trim()) {
        const regex = new RegExp(search.trim(), "i");
        const searchOr = [
            { title: regex },
            { description: regex },
            { category: regex },
            { tags: regex },
        ];
        if (filter.$or) {
            filter.$and = [{ $or: filter.$or }, { $or: searchOr }];
            delete filter.$or;
        } else {
            filter.$or = searchOr;
        }
    }

    const quizzes = await Quiz.find(filter)
        .populate("createdBy", "name email role")
        .sort({ createdAt: -1 });

    // Fetch current user's attempts for these quizzes
    const quizIds = quizzes.map((q) => q._id);
    const userAttempts = await Attempt.find({
        user: req.user._id,
        quiz: { $in: quizIds },
    })
        .select("quiz status percentage passed startedAt expiresAt")
        .sort({ createdAt: -1 });

    const attemptStatsByQuiz = new Map();
    for (const att of userAttempts) {
        const key = att.quiz.toString();
        if (!attemptStatsByQuiz.has(key)) {
            attemptStatsByQuiz.set(key, {
                attemptsUsed: 0,
                bestScore: null,
                hasPassed: false,
                activeAttemptId: null,
            });
        }
        const stat = attemptStatsByQuiz.get(key);
        if (att.status === "in-progress") {
            stat.activeAttemptId = att._id;
        } else {
            stat.attemptsUsed += 1;
            if (stat.bestScore === null || att.percentage > stat.bestScore) {
                stat.bestScore = att.percentage;
            }
            if (att.passed) stat.hasPassed = true;
        }
    }

    // Fetch submission counts for managers
    let submissionCounts = new Map();
    if (["mentor", "admin"].includes(req.user.role)) {
        const agg = await Attempt.aggregate([
            {
                $match: {
                    quiz: { $in: quizIds },
                    status: { $in: ["submitted", "auto-submitted"] },
                },
            },
            {
                $group: {
                    _id: "$quiz",
                    count: { $sum: 1 },
                    avgPercentage: { $avg: "$percentage" },
                },
            },
        ]);
        submissionCounts = new Map(
            agg.map((a) => [
                a._id.toString(),
                {
                    submissionCount: a.count,
                    avgScore: Math.round(a.avgPercentage || 0),
                },
            ]),
        );
    }

    const result = quizzes.map((quiz) => {
        const id = quiz._id.toString();
        const myStat = attemptStatsByQuiz.get(id) || {
            attemptsUsed: 0,
            bestScore: null,
            hasPassed: false,
            activeAttemptId: null,
        };
        const subStat = submissionCounts.get(id) || {
            submissionCount: 0,
            avgScore: 0,
        };

        return sanitizeQuizSummary(quiz, {
            myStats: myStat,
            canManage: canManageQuiz(quiz, req.user),
            ...(canManageQuiz(quiz, req.user)
                ? {
                      submissionCount: subStat.submissionCount,
                      avgScore: subStat.avgScore,
                  }
                : {}),
        });
    });

    res.status(200).json(
        new ApiResponse(200, { quizzes: result }, "Quizzes fetched"),
    );
});

// GET /api/v1/quizzes/categories
const getCategories = asyncHandler(async (req, res) => {
    const filter = req.user.role === "user" ? { isPublished: true } : {};
    const categories = await Quiz.distinct("category", filter);
    res.status(200).json(
        new ApiResponse(
            200,
            { categories: categories.filter(Boolean).sort() },
            "Categories fetched",
        ),
    );
});

// GET /api/v1/quizzes/:id
const getQuizById = asyncHandler(async (req, res) => {
    const quiz = await Quiz.findById(req.params.id).populate(
        "createdBy",
        "name email role",
    );

    if (!quiz) {
        throw new ApiError(404, "Quiz not found");
    }

    const manager = canManageQuiz(quiz, req.user);
    if (!quiz.isPublished && !manager) {
        throw new ApiError(403, "This quiz is not published yet");
    }

    // If manager explicitly requests edit mode, include full questions with answers
    if (manager && req.query.includeAnswers === "true") {
        return res
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    { quiz: { ...quiz.toJSON(), canManage: true } },
                    "Quiz fetched",
                ),
            );
    }

    const myAttempts = await Attempt.find({
        quiz: quiz._id,
        user: req.user._id,
    })
        .select(
            "status score totalPoints percentage passed timeTakenSeconds startedAt submittedAt expiresAt",
        )
        .sort({ createdAt: -1 });

    const activeAttempt = myAttempts.find((a) => a.status === "in-progress");
    const completedAttempts = myAttempts.filter(
        (a) => a.status !== "in-progress",
    );

    const payload = sanitizeQuizSummary(quiz, {
        canManage: manager,
        myAttempts: completedAttempts,
        attemptsUsed: completedAttempts.length,
        activeAttemptId: activeAttempt ? activeAttempt._id : null,
        canStartAttempt:
            quiz.maxAttempts === 0 ||
            completedAttempts.length < quiz.maxAttempts ||
            Boolean(activeAttempt),
    });

    res.status(200).json(
        new ApiResponse(200, { quiz: payload }, "Quiz fetched"),
    );
});

// POST /api/v1/quizzes
const createQuiz = asyncHandler(async (req, res) => {
    const {
        title,
        description,
        category,
        difficulty,
        timeLimitMinutes,
        passingScore,
        maxAttempts,
        shuffleQuestions,
        shuffleOptions,
        showAnswersAfterSubmit,
        isPublished,
        startsAt,
        endsAt,
        tags,
        questions,
    } = req.body;

    if (!title || !title.trim()) {
        throw new ApiError(400, "Quiz title is required");
    }

    const validatedQuestions =
        questions && questions.length > 0 ? validateQuestions(questions) : [];

    if (isPublished && validatedQuestions.length === 0) {
        throw new ApiError(
            400,
            "Add at least one question before publishing the quiz",
        );
    }

    const quiz = await Quiz.create({
        title: title.trim(),
        description: (description || "").trim(),
        category: (category || "General").trim(),
        difficulty: ["easy", "medium", "hard"].includes(difficulty)
            ? difficulty
            : "medium",
        createdBy: req.user._id,
        timeLimitMinutes: Math.max(1, Math.min(180, Number(timeLimitMinutes) || 15)),
        passingScore: Math.max(0, Math.min(100, Number(passingScore ?? 50))),
        maxAttempts: Math.max(0, Number(maxAttempts ?? 3)),
        shuffleQuestions: shuffleQuestions !== false,
        shuffleOptions: shuffleOptions !== false,
        showAnswersAfterSubmit: showAnswersAfterSubmit !== false,
        isPublished: Boolean(isPublished),
        startsAt: startsAt || null,
        endsAt: endsAt || null,
        tags: Array.isArray(tags)
            ? tags.map((t) => String(t).trim()).filter(Boolean)
            : [],
        questions: validatedQuestions,
    });

    res.status(201).json(
        new ApiResponse(201, { quiz }, "Quiz created successfully"),
    );
});

// PUT /api/v1/quizzes/:id
const updateQuiz = asyncHandler(async (req, res) => {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
        throw new ApiError(404, "Quiz not found");
    }

    if (!canManageQuiz(quiz, req.user)) {
        throw new ApiError(403, "You are not authorized to edit this quiz");
    }

    const {
        title,
        description,
        category,
        difficulty,
        timeLimitMinutes,
        passingScore,
        maxAttempts,
        shuffleQuestions,
        shuffleOptions,
        showAnswersAfterSubmit,
        isPublished,
        startsAt,
        endsAt,
        tags,
        questions,
    } = req.body;

    if (title !== undefined) quiz.title = title.trim();
    if (description !== undefined) quiz.description = description.trim();
    if (category !== undefined) quiz.category = category.trim() || "General";
    if (difficulty && ["easy", "medium", "hard"].includes(difficulty)) {
        quiz.difficulty = difficulty;
    }
    if (timeLimitMinutes !== undefined) {
        quiz.timeLimitMinutes = Math.max(
            1,
            Math.min(180, Number(timeLimitMinutes) || 15),
        );
    }
    if (passingScore !== undefined) {
        quiz.passingScore = Math.max(0, Math.min(100, Number(passingScore)));
    }
    if (maxAttempts !== undefined) {
        quiz.maxAttempts = Math.max(0, Number(maxAttempts));
    }
    if (shuffleQuestions !== undefined) {
        quiz.shuffleQuestions = Boolean(shuffleQuestions);
    }
    if (shuffleOptions !== undefined) {
        quiz.shuffleOptions = Boolean(shuffleOptions);
    }
    if (showAnswersAfterSubmit !== undefined) {
        quiz.showAnswersAfterSubmit = Boolean(showAnswersAfterSubmit);
    }
    if (startsAt !== undefined) quiz.startsAt = startsAt || null;
    if (endsAt !== undefined) quiz.endsAt = endsAt || null;
    if (Array.isArray(tags)) {
        quiz.tags = tags.map((t) => String(t).trim()).filter(Boolean);
    }
    if (questions !== undefined) {
        quiz.questions = validateQuestions(questions);
    }
    if (isPublished !== undefined) {
        if (isPublished && quiz.questions.length === 0) {
            throw new ApiError(
                400,
                "Add at least one question before publishing the quiz",
            );
        }
        quiz.isPublished = Boolean(isPublished);
    }

    await quiz.save();

    res.status(200).json(
        new ApiResponse(200, { quiz }, "Quiz updated successfully"),
    );
});

// PATCH /api/v1/quizzes/:id/publish
const togglePublishQuiz = asyncHandler(async (req, res) => {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
        throw new ApiError(404, "Quiz not found");
    }

    if (!canManageQuiz(quiz, req.user)) {
        throw new ApiError(403, "You are not authorized to modify this quiz");
    }

    const nextState =
        typeof req.body?.isPublished === "boolean"
            ? req.body.isPublished
            : !quiz.isPublished;

    if (nextState && quiz.questions.length === 0) {
        throw new ApiError(
            400,
            "Add at least one question before publishing the quiz",
        );
    }

    quiz.isPublished = nextState;
    await quiz.save();

    res.status(200).json(
        new ApiResponse(
            200,
            { quiz: sanitizeQuizSummary(quiz) },
            nextState ? "Quiz published" : "Quiz moved to drafts",
        ),
    );
});

// DELETE /api/v1/quizzes/:id
const deleteQuiz = asyncHandler(async (req, res) => {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
        throw new ApiError(404, "Quiz not found");
    }

    if (!canManageQuiz(quiz, req.user)) {
        throw new ApiError(403, "You are not authorized to delete this quiz");
    }

    await Attempt.deleteMany({ quiz: quiz._id });
    await quiz.deleteOne();

    res.status(200).json(
        new ApiResponse(200, null, "Quiz and its attempts deleted successfully"),
    );
});

// GET /api/v1/quizzes/:id/leaderboard
const getQuizLeaderboard = asyncHandler(async (req, res) => {
    const quiz = await Quiz.findById(req.params.id).select(
        "title isPublished createdBy",
    );
    if (!quiz) {
        throw new ApiError(404, "Quiz not found");
    }

    if (!quiz.isPublished && !canManageQuiz(quiz, req.user)) {
        throw new ApiError(403, "Quiz is not published");
    }

    const bestAttempts = await Attempt.aggregate([
        {
            $match: {
                quiz: quiz._id,
                status: { $in: ["submitted", "auto-submitted"] },
            },
        },
        {
            $sort: { percentage: -1, timeTakenSeconds: 1, submittedAt: 1 },
        },
        {
            $group: {
                _id: "$user",
                attemptId: { $first: "$_id" },
                score: { $first: "$score" },
                totalPoints: { $first: "$totalPoints" },
                percentage: { $first: "$percentage" },
                passed: { $first: "$passed" },
                timeTakenSeconds: { $first: "$timeTakenSeconds" },
                submittedAt: { $first: "$submittedAt" },
            },
        },
        {
            $sort: { percentage: -1, timeTakenSeconds: 1 },
        },
        { $limit: 25 },
        {
            $lookup: {
                from: "users",
                localField: "_id",
                foreignField: "_id",
                as: "userInfo",
            },
        },
        { $unwind: "$userInfo" },
        {
            $project: {
                _id: 0,
                userId: "$_id",
                name: "$userInfo.name",
                attemptId: 1,
                score: 1,
                totalPoints: 1,
                percentage: 1,
                passed: 1,
                timeTakenSeconds: 1,
                submittedAt: 1,
            },
        },
    ]);

    const leaderboard = bestAttempts.map((entry, idx) => ({
        rank: idx + 1,
        ...entry,
        isCurrentUser: entry.userId.toString() === req.user._id.toString(),
    }));

    res.status(200).json(
        new ApiResponse(200, { leaderboard }, "Leaderboard fetched"),
    );
});

// GET /api/v1/quizzes/:id/analytics
const getQuizAnalytics = asyncHandler(async (req, res) => {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
        throw new ApiError(404, "Quiz not found");
    }

    if (!canManageQuiz(quiz, req.user)) {
        throw new ApiError(
            403,
            "You are not authorized to view analytics for this quiz",
        );
    }

    const attempts = await Attempt.find({
        quiz: quiz._id,
        status: { $in: ["submitted", "auto-submitted"] },
    })
        .populate("user", "name email")
        .sort({ submittedAt: -1 });

    const totalAttempts = attempts.length;
    const percentages = attempts.map((a) => a.percentage);
    const avgScore = totalAttempts
        ? Math.round(percentages.reduce((a, b) => a + b, 0) / totalAttempts)
        : 0;
    const highestScore = totalAttempts ? Math.max(...percentages) : 0;
    const lowestScore = totalAttempts ? Math.min(...percentages) : 0;
    const passedCount = attempts.filter((a) => a.passed).length;
    const passRate = totalAttempts
        ? Math.round((passedCount / totalAttempts) * 100)
        : 0;
    const avgTimeSeconds = totalAttempts
        ? Math.round(
              attempts.reduce((s, a) => s + (a.timeTakenSeconds || 0), 0) /
                  totalAttempts,
          )
        : 0;

    // Score distribution buckets
    const buckets = [
        { range: "0-20%", count: 0 },
        { range: "21-40%", count: 0 },
        { range: "41-60%", count: 0 },
        { range: "61-80%", count: 0 },
        { range: "81-100%", count: 0 },
    ];
    for (const p of percentages) {
        if (p <= 20) buckets[0].count += 1;
        else if (p <= 40) buckets[1].count += 1;
        else if (p <= 60) buckets[2].count += 1;
        else if (p <= 80) buckets[3].count += 1;
        else buckets[4].count += 1;
    }

    // Per-question accuracy
    const questionStats = quiz.questions.map((q, idx) => {
        let correct = 0;
        let answered = 0;
        for (const att of attempts) {
            const ans = att.answers.find(
                (a) => a.questionId.toString() === q._id.toString(),
            );
            if (ans && ans.selectedOptionIds.length > 0) {
                answered += 1;
                if (ans.isCorrect) correct += 1;
            }
        }
        return {
            index: idx + 1,
            questionId: q._id,
            questionText: q.questionText,
            type: q.type,
            correct,
            answered,
            totalAttempts,
            accuracy: totalAttempts
                ? Math.round((correct / totalAttempts) * 100)
                : 0,
        };
    });

    const submissions = attempts.map((a) => ({
        _id: a._id,
        studentName: a.user?.name || "Unknown",
        studentEmail: a.user?.email || "",
        score: a.score,
        totalPoints: a.totalPoints,
        percentage: a.percentage,
        passed: a.passed,
        status: a.status,
        timeTakenSeconds: a.timeTakenSeconds,
        tabSwitchCount: a.tabSwitchCount,
        isAutoSubmitted: a.isAutoSubmitted,
        submittedAt: a.submittedAt,
    }));

    res.status(200).json(
        new ApiResponse(
            200,
            {
                quiz: sanitizeQuizSummary(quiz),
                summary: {
                    totalAttempts,
                    avgScore,
                    highestScore,
                    lowestScore,
                    passRate,
                    passedCount,
                    avgTimeSeconds,
                },
                scoreDistribution: buckets,
                questionStats,
                submissions,
            },
            "Analytics fetched",
        ),
    );
});

export {
    getQuizzes,
    getCategories,
    getQuizById,
    createQuiz,
    updateQuiz,
    togglePublishQuiz,
    deleteQuiz,
    getQuizLeaderboard,
    getQuizAnalytics,
};
