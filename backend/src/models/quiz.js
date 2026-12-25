import mongoose from "mongoose";

const optionSchema = new mongoose.Schema(
    {
        text: {
            type: String,
            required: [true, "Option text is required"],
            trim: true,
        },
        isCorrect: {
            type: Boolean,
            default: false,
        },
    },
    { _id: true },
);

const questionSchema = new mongoose.Schema(
    {
        questionText: {
            type: String,
            required: [true, "Question text is required"],
            trim: true,
        },
        type: {
            type: String,
            enum: ["mcq", "true-false", "multi-select"],
            default: "mcq",
        },
        options: {
            type: [optionSchema],
            validate: {
                validator(arr) {
                    return Array.isArray(arr) && arr.length >= 2;
                },
                message: "Each question must have at least 2 options",
            },
        },
        points: {
            type: Number,
            default: 1,
            min: [1, "Points must be at least 1"],
            max: [100, "Points cannot exceed 100"],
        },
        explanation: {
            type: String,
            trim: true,
            default: "",
        },
    },
    { _id: true },
);

const quizSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Quiz title is required"],
            trim: true,
            maxlength: [140, "Title cannot exceed 140 characters"],
        },
        description: {
            type: String,
            trim: true,
            default: "",
            maxlength: [1000, "Description cannot exceed 1000 characters"],
        },
        category: {
            type: String,
            required: [true, "Category is required"],
            trim: true,
            default: "General",
        },
        difficulty: {
            type: String,
            enum: ["easy", "medium", "hard"],
            default: "medium",
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        timeLimitMinutes: {
            type: Number,
            required: true,
            default: 15,
            min: [1, "Time limit must be at least 1 minute"],
            max: [180, "Time limit cannot exceed 180 minutes"],
        },
        passingScore: {
            type: Number,
            default: 50,
            min: [0, "Passing score cannot be negative"],
            max: [100, "Passing score cannot exceed 100"],
        },
        maxAttempts: {
            type: Number,
            default: 3,
            min: [0, "Max attempts cannot be negative"], // 0 = unlimited
        },
        shuffleQuestions: {
            type: Boolean,
            default: true,
        },
        shuffleOptions: {
            type: Boolean,
            default: true,
        },
        showAnswersAfterSubmit: {
            type: Boolean,
            default: true,
        },
        isPublished: {
            type: Boolean,
            default: false,
            index: true,
        },
        startsAt: {
            type: Date,
            default: null,
        },
        endsAt: {
            type: Date,
            default: null,
        },
        tags: {
            type: [String],
            default: [],
        },
        questions: {
            type: [questionSchema],
            default: [],
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    },
);

quizSchema.virtual("totalQuestions").get(function () {
    return this.questions?.length || 0;
});

quizSchema.virtual("totalPoints").get(function () {
    return (this.questions || []).reduce(
        (sum, q) => sum + (Number(q.points) || 1),
        0,
    );
});

quizSchema.index({ title: "text", description: "text", category: "text" });

export const Quiz = mongoose.model("Quiz", quizSchema);
