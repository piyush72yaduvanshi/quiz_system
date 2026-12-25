import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
    ArrowLeft,
    Plus,
    Trash2,
    Save,
    CheckCircle2,
    Circle,
    Copy,
    Globe,
    Settings2,
    ListChecks,
} from "lucide-react";
import api, { getErrorMessage } from "../lib/api";
import { Button, Card, Input, Spinner } from "../components/ui";
import { cn } from "../lib/utils";

const createEmptyQuestion = (type = "mcq") => ({
    questionText: "",
    type,
    points: 2,
    explanation: "",
    options:
        type === "true-false"
            ? [
                  { text: "True", isCorrect: true },
                  { text: "False", isCorrect: false },
              ]
            : [
                  { text: "", isCorrect: true },
                  { text: "", isCorrect: false },
                  { text: "", isCorrect: false },
                  { text: "", isCorrect: false },
              ],
});

export const QuizBuilderPage = () => {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const navigate = useNavigate();

    const [loading, setLoading] = useState(isEdit);
    const [saving, setSaving] = useState(false);
    const [tab, setTab] = useState("details"); // details | questions

    const [quiz, setQuiz] = useState({
        title: "",
        description: "",
        category: "Web Development",
        difficulty: "medium",
        timeLimitMinutes: 15,
        passingScore: 60,
        maxAttempts: 3,
        shuffleQuestions: true,
        shuffleOptions: true,
        showAnswersAfterSubmit: true,
        isPublished: false,
        tagsInput: "",
    });
    const [questions, setQuestions] = useState([createEmptyQuestion("mcq")]);

    useEffect(() => {
        if (!isEdit) return;
        api.get(`/quizzes/${id}?includeAnswers=true`)
            .then(({ data }) => {
                const q = data.data.quiz;
                setQuiz({
                    title: q.title || "",
                    description: q.description || "",
                    category: q.category || "General",
                    difficulty: q.difficulty || "medium",
                    timeLimitMinutes: q.timeLimitMinutes || 15,
                    passingScore: q.passingScore ?? 60,
                    maxAttempts: q.maxAttempts ?? 3,
                    shuffleQuestions: q.shuffleQuestions !== false,
                    shuffleOptions: q.shuffleOptions !== false,
                    showAnswersAfterSubmit: q.showAnswersAfterSubmit !== false,
                    isPublished: Boolean(q.isPublished),
                    tagsInput: (q.tags || []).join(", "),
                });
                setQuestions(
                    q.questions?.length > 0 ? q.questions : [createEmptyQuestion("mcq")],
                );
            })
            .catch((err) => {
                toast.error(getErrorMessage(err, "Failed to load quiz"));
                navigate("/studio");
            })
            .finally(() => setLoading(false));
    }, [id, isEdit, navigate]);

    const updateQuestion = (qIdx, patch) => {
        setQuestions((prev) =>
            prev.map((q, idx) => (idx === qIdx ? { ...q, ...patch } : q)),
        );
    };

    const handleTypeChange = (qIdx, newType) => {
        setQuestions((prev) =>
            prev.map((q, idx) => {
                if (idx !== qIdx) return q;
                if (newType === "true-false") {
                    return {
                        ...q,
                        type: newType,
                        options: [
                            { text: "True", isCorrect: true },
                            { text: "False", isCorrect: false },
                        ],
                    };
                }
                const nextOpts =
                    q.options.length < 3
                        ? [
                              { text: "", isCorrect: true },
                              { text: "", isCorrect: false },
                              { text: "", isCorrect: false },
                              { text: "", isCorrect: false },
                          ]
                        : q.options;
                return { ...q, type: newType, options: nextOpts };
            }),
        );
    };

    const updateOptionText = (qIdx, oIdx, text) => {
        setQuestions((prev) =>
            prev.map((q, idx) => {
                if (idx !== qIdx) return q;
                return {
                    ...q,
                    options: q.options.map((o, oi) => (oi === oIdx ? { ...o, text } : o)),
                };
            }),
        );
    };

    const toggleCorrectOption = (qIdx, oIdx) => {
        setQuestions((prev) =>
            prev.map((q, idx) => {
                if (idx !== qIdx) return q;
                if (q.type === "multi-select") {
                    return {
                        ...q,
                        options: q.options.map((o, oi) =>
                            oi === oIdx ? { ...o, isCorrect: !o.isCorrect } : o,
                        ),
                    };
                }
                return {
                    ...q,
                    options: q.options.map((o, oi) => ({
                        ...o,
                        isCorrect: oi === oIdx,
                    })),
                };
            }),
        );
    };

    const addOption = (qIdx) => {
        setQuestions((prev) =>
            prev.map((q, idx) =>
                idx === qIdx
                    ? { ...q, options: [...q.options, { text: "", isCorrect: false }] }
                    : q,
            ),
        );
    };

    const removeOption = (qIdx, oIdx) => {
        setQuestions((prev) =>
            prev.map((q, idx) => {
                if (idx !== qIdx || q.options.length <= 2) return q;
                return { ...q, options: q.options.filter((_, oi) => oi !== oIdx) };
            }),
        );
    };

    const duplicateQuestion = (qIdx) => {
        const copy = JSON.parse(JSON.stringify(questions[qIdx]));
        delete copy._id;
        copy.options = copy.options.map(({ text, isCorrect }) => ({ text, isCorrect }));
        setQuestions((prev) => [
            ...prev.slice(0, qIdx + 1),
            copy,
            ...prev.slice(qIdx + 1),
        ]);
    };

    const handleSave = async (publishOverride) => {
        if (!quiz.title.trim()) {
            toast.error("Please enter a quiz title");
            setTab("details");
            return;
        }

        const isPublished =
            typeof publishOverride === "boolean" ? publishOverride : quiz.isPublished;

        const payload = {
            ...quiz,
            isPublished,
            tags: quiz.tagsInput
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean),
            timeLimitMinutes: Number(quiz.timeLimitMinutes) || 15,
            passingScore: Number(quiz.passingScore ?? 60),
            maxAttempts: Number(quiz.maxAttempts ?? 0),
            questions,
        };

        setSaving(true);
        try {
            if (isEdit) {
                await api.put(`/quizzes/${id}`, payload);
                toast.success(
                    publishOverride === true ? "Quiz published!" : "Quiz updated!",
                );
            } else {
                await api.post("/quizzes", payload);
                toast.success(
                    publishOverride === true ? "Quiz created & published!" : "Quiz saved as draft!",
                );
            }
            navigate("/studio");
        } catch (err) {
            toast.error(getErrorMessage(err, "Could not save quiz"));
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Spinner className="h-8 w-8" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <Link
                        to="/studio"
                        className="mb-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Studio
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {isEdit ? "Edit Quiz" : "Create New Quiz"}
                    </h1>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button
                        variant="secondary"
                        loading={saving}
                        onClick={() => handleSave(false)}
                    >
                        <Save className="h-4 w-4" />
                        Save Draft
                    </Button>
                    <Button loading={saving} onClick={() => handleSave(true)}>
                        <Globe className="h-4 w-4" />
                        Save &amp; Publish
                    </Button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800">
                <button
                    onClick={() => setTab("details")}
                    className={cn(
                        "inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition",
                        tab === "details"
                            ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                            : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400",
                    )}
                >
                    <Settings2 className="h-4 w-4" />
                    Settings &amp; Details
                </button>
                <button
                    onClick={() => setTab("questions")}
                    className={cn(
                        "inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition",
                        tab === "questions"
                            ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                            : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400",
                    )}
                >
                    <ListChecks className="h-4 w-4" />
                    Questions ({questions.length})
                </button>
            </div>

            {tab === "details" ? (
                <Card className="p-6 space-y-5">
                    <div className="grid gap-5 md:grid-cols-2">
                        <div className="md:col-span-2">
                            <Input
                                label="Quiz title"
                                required
                                placeholder="e.g. Operating Systems Midterm Practice"
                                value={quiz.title}
                                onChange={(e) => setQuiz({ ...quiz, title: e.target.value })}
                            />
                        </div>

                        <div className="md:col-span-2 space-y-1.5">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Description
                            </label>
                            <textarea
                                rows={3}
                                placeholder="Explain what topics this quiz covers and any instructions..."
                                value={quiz.description}
                                onChange={(e) => setQuiz({ ...quiz, description: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100"
                            />
                        </div>

                        <Input
                            label="Category"
                            placeholder="e.g. Data Structures"
                            value={quiz.category}
                            onChange={(e) => setQuiz({ ...quiz, category: e.target.value })}
                        />

                        <div className="space-y-1.5">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Difficulty
                            </label>
                            <select
                                value={quiz.difficulty}
                                onChange={(e) => setQuiz({ ...quiz, difficulty: e.target.value })}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100"
                            >
                                <option value="easy">Easy</option>
                                <option value="medium">Medium</option>
                                <option value="hard">Hard</option>
                            </select>
                        </div>

                        <Input
                            label="Time limit (minutes)"
                            type="number"
                            min={1}
                            max={180}
                            value={quiz.timeLimitMinutes}
                            onChange={(e) =>
                                setQuiz({ ...quiz, timeLimitMinutes: e.target.value })
                            }
                        />

                        <Input
                            label="Passing score (%)"
                            type="number"
                            min={0}
                            max={100}
                            value={quiz.passingScore}
                            onChange={(e) => setQuiz({ ...quiz, passingScore: e.target.value })}
                        />

                        <Input
                            label="Max attempts (0 = unlimited)"
                            type="number"
                            min={0}
                            value={quiz.maxAttempts}
                            onChange={(e) => setQuiz({ ...quiz, maxAttempts: e.target.value })}
                        />

                        <Input
                            label="Tags (comma separated)"
                            placeholder="e.g. OS, Scheduling, Deadlocks"
                            value={quiz.tagsInput}
                            onChange={(e) => setQuiz({ ...quiz, tagsInput: e.target.value })}
                        />
                    </div>

                    <div className="grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3 dark:border-slate-800">
                        {[
                            { key: "shuffleQuestions", label: "Shuffle question order" },
                            { key: "shuffleOptions", label: "Shuffle answer options" },
                            { key: "showAnswersAfterSubmit", label: "Show answers after submit" },
                        ].map((item) => (
                            <label
                                key={item.key}
                                className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3.5 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                            >
                                <input
                                    type="checkbox"
                                    checked={quiz[item.key]}
                                    onChange={(e) =>
                                        setQuiz({ ...quiz, [item.key]: e.target.checked })
                                    }
                                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <span>{item.label}</span>
                            </label>
                        ))}
                    </div>

                    <div className="flex justify-end">
                        <Button onClick={() => setTab("questions")}>
                            Continue to Questions →
                        </Button>
                    </div>
                </Card>
            ) : (
                <div className="space-y-4">
                    {questions.map((q, qIdx) => (
                        <Card key={qIdx} className="p-5 sm:p-6">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                                <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                                    Question {qIdx + 1}
                                </span>
                                <div className="flex flex-wrap items-center gap-2">
                                    <select
                                        value={q.type}
                                        onChange={(e) => handleTypeChange(qIdx, e.target.value)}
                                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
                                    >
                                        <option value="mcq">Single Choice (MCQ)</option>
                                        <option value="true-false">True / False</option>
                                        <option value="multi-select">Multi-Select</option>
                                    </select>
                                    <input
                                        type="number"
                                        min={1}
                                        max={100}
                                        title="Points"
                                        value={q.points}
                                        onChange={(e) =>
                                            updateQuestion(qIdx, {
                                                points: Math.max(1, Number(e.target.value) || 1),
                                            })
                                        }
                                        className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
                                    />
                                    <span className="text-xs text-slate-400">pts</span>
                                    <button
                                        type="button"
                                        onClick={() => duplicateQuestion(qIdx)}
                                        title="Duplicate"
                                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                                    >
                                        <Copy className="h-4 w-4" />
                                    </button>
                                    {questions.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setQuestions((prev) =>
                                                    prev.filter((_, idx) => idx !== qIdx),
                                                )
                                            }
                                            title="Remove"
                                            className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="mt-4 space-y-4">
                                <textarea
                                    rows={2}
                                    placeholder="Enter your question prompt..."
                                    value={q.questionText}
                                    onChange={(e) =>
                                        updateQuestion(qIdx, { questionText: e.target.value })
                                    }
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100"
                                />

                                <div className="space-y-2">
                                    <p className="text-xs font-medium text-slate-500">
                                        {q.type === "multi-select"
                                            ? "Click checkmarks to select ALL correct answers:"
                                            : "Click the circle next to the correct answer:"}
                                    </p>
                                    {q.options.map((opt, oIdx) => (
                                        <div key={oIdx} className="flex items-center gap-2.5">
                                            <button
                                                type="button"
                                                onClick={() => toggleCorrectOption(qIdx, oIdx)}
                                                className={cn(
                                                    "shrink-0 transition",
                                                    opt.isCorrect
                                                        ? "text-emerald-600 dark:text-emerald-400"
                                                        : "text-slate-300 hover:text-slate-500 dark:text-slate-600",
                                                )}
                                            >
                                                {opt.isCorrect ? (
                                                    <CheckCircle2 className="h-5 w-5" />
                                                ) : (
                                                    <Circle className="h-5 w-5" />
                                                )}
                                            </button>
                                            <input
                                                type="text"
                                                disabled={q.type === "true-false"}
                                                placeholder={`Option ${oIdx + 1}`}
                                                value={opt.text}
                                                onChange={(e) =>
                                                    updateOptionText(qIdx, oIdx, e.target.value)
                                                }
                                                className={cn(
                                                    "flex-1 rounded-xl border px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:bg-slate-800/60",
                                                    opt.isCorrect
                                                        ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-500/40 dark:bg-emerald-500/10"
                                                        : "border-slate-200 bg-white dark:border-slate-700",
                                                )}
                                            />
                                            {q.type !== "true-false" && q.options.length > 2 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeOption(qIdx, oIdx)}
                                                    className="p-1.5 text-slate-400 hover:text-rose-500"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    {q.type !== "true-false" && (
                                        <button
                                            type="button"
                                            onClick={() => addOption(qIdx)}
                                            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                                        >
                                            <Plus className="h-3.5 w-3.5" /> Add option
                                        </button>
                                    )}
                                </div>

                                <Input
                                    label="Explanation (optional, shown during answer review)"
                                    placeholder="Explain why the correct answer is right..."
                                    value={q.explanation}
                                    onChange={(e) =>
                                        updateQuestion(qIdx, { explanation: e.target.value })
                                    }
                                />
                            </div>
                        </Card>
                    ))}

                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            variant="secondary"
                            onClick={() =>
                                setQuestions((prev) => [...prev, createEmptyQuestion("mcq")])
                            }
                        >
                            <Plus className="h-4 w-4" /> Add MCQ
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() =>
                                setQuestions((prev) => [
                                    ...prev,
                                    createEmptyQuestion("true-false"),
                                ])
                            }
                        >
                            <Plus className="h-4 w-4" /> Add True / False
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() =>
                                setQuestions((prev) => [
                                    ...prev,
                                    createEmptyQuestion("multi-select"),
                                ])
                            }
                        >
                            <Plus className="h-4 w-4" /> Add Multi-Select
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};
