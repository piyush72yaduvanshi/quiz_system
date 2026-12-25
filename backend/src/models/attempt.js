import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
    {
        questionId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
        },
        selectedOptionIds: {
            type: [mongoose.Schema.Types.ObjectId],
            default: [],
        },
        flagged: {
            type: Boolean,
            default: false,
        },
        isCorrect: {
            type: Boolean,
            default: false,
        },
        pointsEarned: {
            type: Number,
            default: 0,
        },
    },
    { _id: false },
);

const attemptSchema = new mongoose.Schema(
    {
        quiz: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Quiz",
            required: true,
            index: true,
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        status: {
            type: String,
            enum: ["in-progress", "submitted", "auto-submitted"],
            default: "in-progress",
            index: true,
        },
        startedAt: {
            type: Date,
            default: Date.now,
            required: true,
        },
        expiresAt: {
            type: Date,
            required: true,
        },
        submittedAt: {
            type: Date,
            default: null,
        },
        questionOrder: {
            type: [mongoose.Schema.Types.ObjectId],
            default: [],
        },
        optionOrder: {
            type: Map,
            of: [mongoose.Schema.Types.ObjectId],
            default: {},
        },
        answers: {
            type: [answerSchema],
            default: [],
        },
        score: {
            type: Number,
            default: 0,
        },
        totalPoints: {
            type: Number,
            default: 0,
        },
        percentage: {
            type: Number,
            default: 0,
        },
        correctCount: {
            type: Number,
            default: 0,
        },
        totalQuestions: {
            type: Number,
            default: 0,
        },
        passed: {
            type: Boolean,
            default: false,
        },
        timeTakenSeconds: {
            type: Number,
            default: 0,
        },
        tabSwitchCount: {
            type: Number,
            default: 0,
        },
        isAutoSubmitted: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    },
);

attemptSchema.index({ quiz: 1, user: 1, status: 1 });
attemptSchema.index({ user: 1, createdAt: -1 });
attemptSchema.index({ quiz: 1, status: 1, percentage: -1 });

export const Attempt = mongoose.model("Attempt", attemptSchema);
