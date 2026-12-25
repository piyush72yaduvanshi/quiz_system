import { Quiz } from "../models/quiz.js";
import { Attempt } from "../models/attempt.js";
import { User } from "../models/user.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";

const shuffleArray = (items) => {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
};

const gradeAttempt = (attempt, quiz, isAutoSubmitted = false) => {
    const answerMap = new Map(
        attempt.answers.map((a) => [a.questionId.toString(), a]),
    );

    let score = 0;
    let totalPoints = 0;
    let correctCount = 0;
    const gradedAnswers = [];

    for (const q of quiz.questions) {
        const qPoints = Number(q.points) || 1;
        totalPoints += qPoints;

        const existing = answerMap.get(q._id.toString());
        const selectedIds = (existing?.selectedOptionIds || [])
            .map((id) => id.toString())
            .sort();

        const correctIds = q.options
            .filter((o) => o.isCorrect)
            .map((o) => o._id.toString())
            .sort();

        const isCorrect =
            selectedIds.length > 0 &&
            selectedIds.length === correctIds.length &&
            selectedIds.every((val, idx) => val === correctIds[idx]);

        const pointsEarned = isCorrect ? qPoints : 0;
        if (isCorrect) correctCount += 1;
        score += pointsEarned;

        gradedAnswers.push({
            questionId: q._id,
            selectedOptionIds: existing?.selectedOptionIds || [],
            flagged: Boolean(existing?.flagged),
            isCorrect,
            pointsEarned,
        });
    }

    const now = new Date();
    const maxSeconds = quiz.timeLimitMinutes * 60;
    const elapsedSeconds = Math.max(
        1,
        Math.round((now.getTime() - attempt.startedAt.getTime()) / 1000),
    );
    const timeTakenSeconds = isAutoSubmitted
        ? Math.min(elapsedSeconds, maxSeconds)
        : Math.min(elapsedSeconds, maxSeconds);

    const percentage =
        totalPoints > 0 ? Math.round((score / totalPoints) * 100) : 0;
    const passed = percentage >= quiz.passingScore;

    attempt.answers = gradedAnswers;
    attempt.score = score;
    attempt.totalPoints = totalPoints;
    attempt.percentage = percentage;
    attempt.correctCount = correctCount;
    attempt.totalQuestions = quiz.questions.length;
    attempt.passed = passed;
    attempt.timeTakenSeconds = timeTakenSeconds;
    attempt.submittedAt = now;
    attempt.isAutoSubmitted = isAutoSubmitted;
    attempt.status = isAutoSubmitted ? "auto-submitted" : "submitted";

    return attempt;
};

const formatAttemptForTaking = (attempt, quiz) => {
    const questionMap = new Map(
        quiz.questions.map((q) => [q._id.toString(), q]),
    );
    const answerMap = new Map(
        attempt.answers.map((a) => [a.questionId.toString(), a]),
    );

    const order =
        attempt.questionOrder?.length > 0
            ? attempt.questionOrder
            : quiz.questions.map((q) => q._id);

    const questions = order
        .map((qId) => questionMap.get(qId.toString()))
        .filter(Boolean)
        .map((q) => {
            const optionIds = attempt.optionOrder?.get(q._id.toString()) || [];
            const optionMap = new Map(
                q.options.map((o) => [o._id.toString(), o]),
            );

            const orderedOptions =
                optionIds.length > 0
                    ? optionIds
                          .map((oid) => optionMap.get(oid.toString()))
                          .filter(Boolean)
                    : q.options;

            const savedAnswer = answerMap.get(q._id.toString());

            return {
                _id: q._id,
                questionText: q.questionText,
                type: q.type,
                points: q.points,
                options: orderedOptions.map((o) => ({
                    _id: o._id,
                    text: o.text,
                })),
                selectedOptionIds: savedAnswer
                    ? savedAnswer.selectedOptionIds.map((id) => id.toString())
                    : [],
                flagged: Boolean(savedAnswer?.flagged),
            };
        });

    const remainingSeconds = Math.max(
        0,
        Math.floor((attempt.expiresAt.getTime() - Date.now()) / 1000),
    );

    return {
        _id: attempt._id,
        status: attempt.status,
        startedAt: attempt.startedAt,
        expiresAt: attempt.expiresAt,
        remainingSeconds,
        tabSwitchCount: attempt.tabSwitchCount,
        quiz: {
            _id: quiz._id,
            title: quiz.title,
            category: quiz.category,
            difficulty: quiz.difficulty,
            timeLimitMinutes: quiz.timeLimitMinutes,
            passingScore: quiz.passingScore,
            totalQuestions: quiz.questions.length,
        },
        questions,
    };
};

const formatAttemptResult = (attempt, quiz, isManager = false) => {
    const canReview = Boolean(quiz.showAnswersAfterSubmit) || isManager;
    const answerMap = new Map(
        attempt.answers.map((a) => [a.questionId.toString(), a]),
    );

    const review = canReview
        ? quiz.questions.map((q) => {
              const ans = answerMap.get(q._id.toString());
              const selectedIds = (ans?.selectedOptionIds || []).map((id) =>
                  id.toString(),
              );
              return {
                  questionId: q._id,
                  questionText: q.questionText,
                  type: q.type,
                  points: q.points,
                  pointsEarned: ans?.pointsEarned || 0,
                  isCorrect: Boolean(ans?.isCorrect),
                  explanation: q.explanation || "",
                  selectedOptionIds: selectedIds,
                  options: q.options.map((o) => ({
                      _id: o._id,
                      text: o.text,
                      isCorrect: o.isCorrect,
                      isSelected: selectedIds.includes(o._id.toString()),
                  })),
              };
          })
        : [];

    return {
        _id: attempt._id,
        status: attempt.status,
        score: attempt.score,
        totalPoints: attempt.totalPoints,
        percentage: attempt.percentage,
        correctCount: attempt.correctCount,
        totalQuestions: attempt.totalQuestions,
        passed: attempt.passed,
        timeTakenSeconds: attempt.timeTakenSeconds,
        tabSwitchCount: attempt.tabSwitchCount,
        isAutoSubmitted: attempt.isAutoSubmitted,
        startedAt: attempt.startedAt,
        submittedAt: attempt.submittedAt,
        canReview,
        quiz: {
            _id: quiz._id,
            title: quiz.title,
            category: quiz.category,
            difficulty: quiz.difficulty,
            passingScore: quiz.passingScore,
            timeLimitMinutes: quiz.timeLimitMinutes,
            showAnswersAfterSubmit: quiz.showAnswersAfterSubmit,
        },
        student: attempt.user?.name
            ? {
                  _id: attempt.user._id,
                  name: attempt.user.name,
                  email: attempt.user.email,
              }
            : undefined,
        review,
    };
};

// POST /api/v1/attempts/start/:quizId
const startAttempt = asyncHandler(async (req, res) => {
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) {
        throw new ApiError(404, "Quiz not found");
    }

    const isManager =
        req.user.role === "admin" ||
        (req.user.role === "mentor" &&
            quiz.createdBy.toString() === req.user._id.toString());

    if (!quiz.isPublished && !isManager) {
        throw new ApiError(403, "This quiz is not currently published");
    }

    if (quiz.questions.length === 0) {
        throw new ApiError(400, "This quiz has no questions yet");
    }

    const now = new Date();
    if (!isManager) {
        if (quiz.startsAt && now < quiz.startsAt) {
            throw new ApiError(403, "This quiz has not started yet");
        }
        if (quiz.endsAt && now > quiz.endsAt) {
            throw new ApiError(403, "This quiz has already ended");
        }
    }

    // Resume active in-progress attempt if exists
    const activeAttempt = await Attempt.findOne({
        quiz: quiz._id,
        user: req.user._id,
        status: "in-progress",
    });

    if (activeAttempt) {
        if (Date.now() >= activeAttempt.expiresAt.getTime()) {
            gradeAttempt(activeAttempt, quiz, true);
            await activeAttempt.save();
        } else {
            return res
                .status(200)
                .json(
                    new ApiResponse(
                        200,
                        { attempt: formatAttemptForTaking(activeAttempt, quiz) },
                        "Resumed your active attempt",
                    ),
                );
        }
    }

    // Check attempt limits
    if (!isManager && quiz.maxAttempts > 0) {
        const completedCount = await Attempt.countDocuments({
            quiz: quiz._id,
            user: req.user._id,
            status: { $in: ["submitted", "auto-submitted"] },
        });
        if (completedCount >= quiz.maxAttempts) {
            throw new ApiError(
                403,
                `Maximum attempts (${quiz.maxAttempts}) reached for this quiz`,
            );
        }
    }

    const questionIds = quiz.questions.map((q) => q._id);
    const questionOrder = quiz.shuffleQuestions
        ? shuffleArray(questionIds)
        : questionIds;

    const optionOrder = {};
    for (const q of quiz.questions) {
        const optIds = q.options.map((o) => o._id);
        // Never shuffle True/False options so True stays before False
        const shouldShuffle = quiz.shuffleOptions && q.type !== "true-false";
        optionOrder[q._id.toString()] = shouldShuffle
            ? shuffleArray(optIds)
            : optIds;
    }

    const expiresAt = new Date(
        now.getTime() + quiz.timeLimitMinutes * 60 * 1000,
    );

    const attempt = await Attempt.create({
        quiz: quiz._id,
        user: req.user._id,
        status: "in-progress",
        startedAt: now,
        expiresAt,
        questionOrder,
        optionOrder,
        answers: [],
        totalQuestions: quiz.questions.length,
        totalPoints: quiz.questions.reduce(
            (sum, q) => sum + (Number(q.points) || 1),
            0,
        ),
    });

    res.status(201).json(
        new ApiResponse(
            201,
            { attempt: formatAttemptForTaking(attempt, quiz) },
            "Quiz attempt started",
        ),
    );
});

// GET /api/v1/attempts/:attemptId
const getAttempt = asyncHandler(async (req, res) => {
    const attempt = await Attempt.findById(req.params.attemptId).populate(
        "user",
        "name email",
    );
    if (!attempt) {
        throw new ApiError(404, "Attempt not found");
    }

    const quiz = await Quiz.findById(attempt.quiz);
    if (!quiz) {
        throw new ApiError(404, "Associated quiz not found");
    }

    const isOwner = attempt.user._id.toString() === req.user._id.toString();
    const isManager =
        req.user.role === "admin" ||
        (req.user.role === "mentor" &&
            quiz.createdBy.toString() === req.user._id.toString());

    if (!isOwner && !isManager) {
        throw new ApiError(403, "Not authorized to view this attempt");
    }

    // Auto-submit if expired
    if (
        attempt.status === "in-progress" &&
        Date.now() >= attempt.expiresAt.getTime()
    ) {
        gradeAttempt(attempt, quiz, true);
        await attempt.save();
    }

    if (attempt.status === "in-progress") {
        if (!isOwner) {
            throw new ApiError(403, "This attempt is still in progress");
        }
        return res
            .status(200)
            .json(
                new ApiResponse(
                    200,
                    { attempt: formatAttemptForTaking(attempt, quiz) },
                    "Attempt loaded",
                ),
            );
    }

    res.status(200).json(
        new ApiResponse(
            200,
            { result: formatAttemptResult(attempt, quiz, isManager) },
            "Attempt result loaded",
        ),
    );
});

// PATCH /api/v1/attempts/:attemptId/answer
const saveAnswer = asyncHandler(async (req, res) => {
    const { questionId, selectedOptionIds, flagged, incrementTabSwitch } =
        req.body;

    const attempt = await Attempt.findById(req.params.attemptId);
    if (!attempt) {
        throw new ApiError(404, "Attempt not found");
    }

    if (attempt.user.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "Not authorized to modify this attempt");
    }

    if (attempt.status !== "in-progress") {
        throw new ApiError(400, "This attempt has already been submitted");
    }

    const quiz = await Quiz.findById(attempt.quiz);
    if (!quiz) {
        throw new ApiError(404, "Associated quiz not found");
    }

    // If time expired, auto-submit immediately
    if (Date.now() >= attempt.expiresAt.getTime()) {
        gradeAttempt(attempt, quiz, true);
        await attempt.save();
        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    expired: true,
                    result: formatAttemptResult(attempt, quiz, false),
                },
                "Time expired. Quiz was auto-submitted.",
            ),
        );
    }

    if (incrementTabSwitch) {
        attempt.tabSwitchCount += 1;
    }

    if (questionId) {
        const question = quiz.questions.id(questionId);
        if (!question) {
            throw new ApiError(400, "Question not found in this quiz");
        }

        const existingIdx = attempt.answers.findIndex(
            (a) => a.questionId.toString() === questionId.toString(),
        );

        const validOptionIds = new Set(
            question.options.map((o) => o._id.toString()),
        );
        const sanitizedSelected = Array.isArray(selectedOptionIds)
            ? selectedOptionIds.filter((id) => validOptionIds.has(String(id)))
            : undefined;

        if (existingIdx >= 0) {
            if (sanitizedSelected !== undefined) {
                attempt.answers[existingIdx].selectedOptionIds =
                    sanitizedSelected;
            }
            if (typeof flagged === "boolean") {
                attempt.answers[existingIdx].flagged = flagged;
            }
        } else {
            attempt.answers.push({
                questionId,
                selectedOptionIds: sanitizedSelected || [],
                flagged: Boolean(flagged),
            });
        }
    }

    await attempt.save();

    res.status(200).json(
        new ApiResponse(
            200,
            {
                savedAt: new Date().toISOString(),
                tabSwitchCount: attempt.tabSwitchCount,
                remainingSeconds: Math.max(
                    0,
                    Math.floor((attempt.expiresAt.getTime() - Date.now()) / 1000),
                ),
            },
            "Answer saved",
        ),
    );
});

// POST /api/v1/attempts/:attemptId/submit
const submitAttempt = asyncHandler(async (req, res) => {
    const attempt = await Attempt.findById(req.params.attemptId);
    if (!attempt) {
        throw new ApiError(404, "Attempt not found");
    }

    if (attempt.user.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "Not authorized to submit this attempt");
    }

    const quiz = await Quiz.findById(attempt.quiz);
    if (!quiz) {
        throw new ApiError(404, "Associated quiz not found");
    }

    if (attempt.status !== "in-progress") {
        return res.status(200).json(
            new ApiResponse(
                200,
                { result: formatAttemptResult(attempt, quiz, false) },
                "Attempt was already submitted",
            ),
        );
    }

    const isAuto =
        Boolean(req.body?.isAutoSubmitted) ||
        Date.now() >= attempt.expiresAt.getTime();

    gradeAttempt(attempt, quiz, isAuto);
    await attempt.save();

    res.status(200).json(
        new ApiResponse(
            200,
            { result: formatAttemptResult(attempt, quiz, false) },
            isAuto
                ? "Quiz auto-submitted as time expired"
                : "Quiz submitted successfully",
        ),
    );
});

// GET /api/v1/attempts/my
const getMyAttempts = asyncHandler(async (req, res) => {
    const attempts = await Attempt.find({ user: req.user._id })
        .populate("quiz", "title category difficulty passingScore timeLimitMinutes")
        .sort({ createdAt: -1 });

    res.status(200).json(
        new ApiResponse(
            200,
            { attempts },
            "Your quiz attempts fetched successfully",
        ),
    );
});

// GET /api/v1/attempts/dashboard-stats
const getDashboardStats = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const role = req.user.role;

    const myCompleted = await Attempt.find({
        user: userId,
        status: { $in: ["submitted", "auto-submitted"] },
    })
        .populate("quiz", "title category difficulty")
        .sort({ submittedAt: 1 });

    const totalAttempts = myCompleted.length;
    const avgScore = totalAttempts
        ? Math.round(
              myCompleted.reduce((sum, a) => sum + a.percentage, 0) /
                  totalAttempts,
          )
        : 0;
    const passedCount = myCompleted.filter((a) => a.passed).length;
    const passRate = totalAttempts
        ? Math.round((passedCount / totalAttempts) * 100)
        : 0;

    const scoreTrend = myCompleted.slice(-10).map((a, idx) => ({
        name: a.quiz?.title
            ? a.quiz.title.length > 16
                ? `${a.quiz.title.slice(0, 16)}…`
                : a.quiz.title
            : `Attempt ${idx + 1}`,
        score: a.percentage,
        date: a.submittedAt,
    }));

    const availableQuizzesCount = await Quiz.countDocuments({
        isPublished: true,
    });

    const data = {
        student: {
            totalAttempts,
            avgScore,
            passedCount,
            passRate,
            availableQuizzesCount,
            scoreTrend,
            recentAttempts: myCompleted.slice(-5).reverse(),
        },
    };

    if (role === "mentor" || role === "admin") {
        const quizFilter = role === "admin" ? {} : { createdBy: userId };
        const managedQuizzes = await Quiz.find(quizFilter).sort({
            createdAt: -1,
        });
        const managedIds = managedQuizzes.map((q) => q._id);

        const managedAttempts = await Attempt.find({
            quiz: { $in: managedIds },
            status: { $in: ["submitted", "auto-submitted"] },
        });

        const totalSubmissions = managedAttempts.length;
        const classAvg = totalSubmissions
            ? Math.round(
                  managedAttempts.reduce((s, a) => s + a.percentage, 0) /
                      totalSubmissions,
              )
            : 0;

        const quizPerformance = managedQuizzes.slice(0, 6).map((q) => {
            const qAttempts = managedAttempts.filter(
                (a) => a.quiz.toString() === q._id.toString(),
            );
            const avg = qAttempts.length
                ? Math.round(
                      qAttempts.reduce((s, a) => s + a.percentage, 0) /
                          qAttempts.length,
                  )
                : 0;
            return {
                name: q.title.length > 18 ? `${q.title.slice(0, 18)}…` : q.title,
                avgScore: avg,
                submissions: qAttempts.length,
            };
        });

        data.mentor = {
            totalQuizzes: managedQuizzes.length,
            publishedQuizzes: managedQuizzes.filter((q) => q.isPublished).length,
            totalSubmissions,
            classAvg,
            quizPerformance,
            recentQuizzes: managedQuizzes.slice(0, 5).map((q) => ({
                _id: q._id,
                title: q.title,
                category: q.category,
                difficulty: q.difficulty,
                isPublished: q.isPublished,
                totalQuestions: q.questions.length,
                timeLimitMinutes: q.timeLimitMinutes,
            })),
        };
    }

    if (role === "admin") {
        const [totalUsers, totalQuizzes, allAttempts] = await Promise.all([
            User.countDocuments(),
            Quiz.countDocuments(),
            Attempt.countDocuments({
                status: { $in: ["submitted", "auto-submitted"] },
            }),
        ]);
        data.admin = {
            totalUsers,
            totalQuizzes,
            totalAttempts: allAttempts,
        };
    }

    res.status(200).json(
        new ApiResponse(200, data, "Dashboard stats fetched"),
    );
});

export {
    startAttempt,
    getAttempt,
    saveAnswer,
    submitAttempt,
    getMyAttempts,
    getDashboardStats,
};
