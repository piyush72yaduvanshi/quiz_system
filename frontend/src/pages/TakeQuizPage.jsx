import { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
    Clock,
    Flag,
    ChevronLeft,
    ChevronRight,
    CheckCircle2,
    AlertTriangle,
    Send,
    CloudCheck,
    Loader2,
    ShieldAlert,
} from "lucide-react";
import api, { getErrorMessage } from "../lib/api";
import { Badge, Button, Card, Modal, Spinner } from "../components/ui";
import { cn, formatDuration } from "../lib/utils";

export const TakeQuizPage = () => {
    const { attemptId } = useParams();
    const navigate = useNavigate();

    const [attempt, setAttempt] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [remainingSeconds, setRemainingSeconds] = useState(null);
    const [saveState, setSaveState] = useState("idle"); // idle | saving | saved
    const [tabSwitches, setTabSwitches] = useState(0);
    const [showTabWarning, setShowTabWarning] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);

    const submittedRef = useRef(false);

    // Load attempt
    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await api.get(`/attempts/${attemptId}`);
                if (data.data.result) {
                    navigate(`/attempts/${attemptId}/result`, { replace: true });
                    return;
                }
                const att = data.data.attempt;
                setAttempt(att);
                setQuestions(att.questions || []);
                setRemainingSeconds(att.remainingSeconds);
                setTabSwitches(att.tabSwitchCount || 0);
            } catch (err) {
                toast.error(getErrorMessage(err, "Unable to load attempt"));
                navigate("/quizzes", { replace: true });
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [attemptId, navigate]);

    // Submit function
    const handleSubmit = useCallback(
        async (isAuto = false) => {
            if (submittedRef.current) return;
            submittedRef.current = true;
            setSubmitting(true);
            try {
                await api.post(`/attempts/${attemptId}/submit`, {
                    isAutoSubmitted: isAuto,
                });
                toast.success(
                    isAuto
                        ? "Time expired! Your quiz has been auto-submitted."
                        : "Quiz submitted successfully!",
                );
                navigate(`/attempts/${attemptId}/result`, { replace: true });
            } catch (err) {
                submittedRef.current = false;
                toast.error(getErrorMessage(err, "Submission failed"));
            } finally {
                setSubmitting(false);
                setConfirmOpen(false);
            }
        },
        [attemptId, navigate],
    );

    // Countdown timer
    useEffect(() => {
        if (remainingSeconds === null || submitting) return;
        if (remainingSeconds <= 0) {
            handleSubmit(true);
            return;
        }
        const timer = setInterval(() => {
            setRemainingSeconds((prev) => {
                if (prev === null) return null;
                if (prev <= 1) {
                    clearInterval(timer);
                    handleSubmit(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [remainingSeconds, submitting, handleSubmit]);

    // Tab-switch proctoring
    useEffect(() => {
        const onVisibilityChange = () => {
            if (document.hidden && !submittedRef.current && attempt) {
                setShowTabWarning(true);
                setTabSwitches((prev) => prev + 1);
                api.patch(`/attempts/${attemptId}/answer`, {
                    incrementTabSwitch: true,
                }).catch(() => {});
            }
        };
        document.addEventListener("visibilitychange", onVisibilityChange);
        return () => document.removeEventListener("visibilitychange", onVisibilityChange);
    }, [attemptId, attempt]);

    // Autosave helper
    const persistAnswer = useCallback(
        async (questionId, selectedOptionIds, flagged) => {
            setSaveState("saving");
            try {
                const { data } = await api.patch(`/attempts/${attemptId}/answer`, {
                    questionId,
                    selectedOptionIds,
                    flagged,
                });
                if (data.data?.expired) {
                    submittedRef.current = true;
                    toast("Time expired! Quiz auto-submitted.");
                    navigate(`/attempts/${attemptId}/result`, { replace: true });
                    return;
                }
                setSaveState("saved");
            } catch {
                setSaveState("idle");
            }
        },
        [attemptId, navigate],
    );

    const handleSelectOption = useCallback(
        (qIndex, optionId) => {
            setQuestions((prev) => {
                const next = [...prev];
                const q = next[qIndex];
                if (!q) return prev;

                let newSelected;
                if (q.type === "multi-select") {
                    const exists = q.selectedOptionIds.includes(optionId);
                    newSelected = exists
                        ? q.selectedOptionIds.filter((id) => id !== optionId)
                        : [...q.selectedOptionIds, optionId];
                } else {
                    newSelected = [optionId];
                }

                next[qIndex] = { ...q, selectedOptionIds: newSelected };
                persistAnswer(q._id, newSelected, q.flagged);
                return next;
            });
        },
        [persistAnswer],
    );

    const handleToggleFlag = (qIndex) => {
        setQuestions((prev) => {
            const next = [...prev];
            const q = next[qIndex];
            const newFlag = !q.flagged;
            next[qIndex] = { ...q, flagged: newFlag };
            persistAnswer(q._id, q.selectedOptionIds, newFlag);
            return next;
        });
    };

    // Keyboard shortcuts: Left/Right arrows + 1-4 option selection
    useEffect(() => {
        const onKeyDown = (e) => {
            if (confirmOpen || questions.length === 0) return;
            if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

            if (e.key === "ArrowRight") {
                setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
            } else if (e.key === "ArrowLeft") {
                setCurrentIndex((i) => Math.max(0, i - 1));
            } else if (["1", "2", "3", "4", "5", "6"].includes(e.key)) {
                const optIdx = Number(e.key) - 1;
                const q = questions[currentIndex];
                if (q && q.options[optIdx]) {
                    handleSelectOption(currentIndex, q.options[optIdx]._id);
                }
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [confirmOpen, questions, currentIndex, handleSelectOption]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
                <div className="flex flex-col items-center gap-3">
                    <Spinner className="h-8 w-8" />
                    <p className="text-sm text-slate-500">Preparing your assessment room...</p>
                </div>
            </div>
        );
    }

    const currentQ = questions[currentIndex];
    const answeredCount = questions.filter((q) => q.selectedOptionIds.length > 0).length;
    const flaggedCount = questions.filter((q) => q.flagged).length;
    const unansweredCount = questions.length - answeredCount;
    const progressPct = questions.length
        ? Math.round((answeredCount / questions.length) * 100)
        : 0;

    const isLowTime = remainingSeconds !== null && remainingSeconds < 300 && remainingSeconds >= 60;
    const isCriticalTime = remainingSeconds !== null && remainingSeconds < 60;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
            {/* Sticky Exam Header */}
            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
                    <div className="min-w-0">
                        <h1 className="truncate text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                            {attempt?.quiz?.title}
                        </h1>
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                            <span>
                                {answeredCount}/{questions.length} answered
                            </span>
                            {saveState === "saving" && (
                                <span className="inline-flex items-center gap-1 text-indigo-600">
                                    <Loader2 className="h-3 w-3 animate-spin" /> Saving...
                                </span>
                            )}
                            {saveState === "saved" && (
                                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                                    <CloudCheck className="h-3.5 w-3.5" /> Saved
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div
                            className={cn(
                                "flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-sm font-bold tabular-nums",
                                isCriticalTime
                                    ? "animate-pulse border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300"
                                    : isLowTime
                                      ? "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
                                      : "border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100",
                            )}
                        >
                            <Clock className="h-4 w-4" />
                            <span>{formatDuration(remainingSeconds ?? 0)}</span>
                        </div>

                        <Button size="sm" onClick={() => setConfirmOpen(true)}>
                            <Send className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Finish Quiz</span>
                        </Button>
                    </div>
                </div>
                {/* Thin progress bar */}
                <div className="h-1 w-full bg-slate-100 dark:bg-slate-800">
                    <div
                        className="h-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-500"
                        style={{ width: `${progressPct}%` }}
                    />
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
                {showTabWarning && (
                    <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                        <div className="flex items-center gap-2.5">
                            <ShieldAlert className="h-5 w-5 shrink-0 text-amber-600" />
                            <span>
                                <strong>Tab switch detected ({tabSwitches}).</strong> Leaving this
                                exam window is recorded for academic integrity.
                            </span>
                        </div>
                        <button
                            onClick={() => setShowTabWarning(false)}
                            className="text-xs font-semibold underline"
                        >
                            Dismiss
                        </button>
                    </div>
                )}

                <div className="grid gap-6 lg:grid-cols-4">
                    {/* Active Question */}
                    <div className="space-y-4 lg:col-span-3">
                        {currentQ && (
                            <Card className="p-6 sm:p-8">
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                                    <div className="flex items-center gap-2.5">
                                        <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                                            Question {currentIndex + 1} of {questions.length}
                                        </span>
                                        <Badge className="bg-slate-100 text-slate-600 border-slate-200 capitalize dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                                            {currentQ.type === "multi-select"
                                                ? "Multi-Select"
                                                : currentQ.type === "true-false"
                                                  ? "True / False"
                                                  : "Single Choice"}
                                        </Badge>
                                        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20">
                                            {currentQ.points} {currentQ.points === 1 ? "pt" : "pts"}
                                        </Badge>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleToggleFlag(currentIndex)}
                                        className={cn(
                                            "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition",
                                            currentQ.flagged
                                                ? "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
                                                : "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400",
                                        )}
                                    >
                                        <Flag className="h-3.5 w-3.5" />
                                        {currentQ.flagged ? "Flagged" : "Flag for review"}
                                    </button>
                                </div>

                                <h2 className="mt-6 text-lg font-semibold leading-relaxed text-slate-900 sm:text-xl dark:text-white">
                                    {currentQ.questionText}
                                </h2>

                                {currentQ.type === "multi-select" && (
                                    <p className="mt-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                                        Select all options that apply.
                                    </p>
                                )}

                                <div className="mt-6 space-y-3">
                                    {currentQ.options.map((opt, optIdx) => {
                                        const isSelected = currentQ.selectedOptionIds.includes(
                                            opt._id,
                                        );
                                        const letter = String.fromCharCode(65 + optIdx);

                                        return (
                                            <button
                                                key={opt._id}
                                                type="button"
                                                onClick={() =>
                                                    handleSelectOption(currentIndex, opt._id)
                                                }
                                                className={cn(
                                                    "flex w-full items-center gap-4 rounded-xl border-2 p-4 text-left transition-all",
                                                    isSelected
                                                        ? "border-indigo-600 bg-indigo-50/70 shadow-sm dark:border-indigo-400 dark:bg-indigo-500/15"
                                                        : "border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:bg-slate-800/60",
                                                )}
                                            >
                                                <span
                                                    className={cn(
                                                        "flex h-8 w-8 shrink-0 items-center justify-center text-xs font-bold transition",
                                                        currentQ.type === "multi-select"
                                                            ? "rounded-lg"
                                                            : "rounded-full",
                                                        isSelected
                                                            ? "bg-indigo-600 text-white"
                                                            : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
                                                    )}
                                                >
                                                    {isSelected &&
                                                    currentQ.type === "multi-select" ? (
                                                        <CheckCircle2 className="h-4 w-4" />
                                                    ) : (
                                                        letter
                                                    )}
                                                </span>
                                                <span className="text-sm font-medium text-slate-800 sm:text-base dark:text-slate-100">
                                                    {opt.text}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Navigation Footer */}
                                <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
                                    <Button
                                        variant="secondary"
                                        disabled={currentIndex === 0}
                                        onClick={() => setCurrentIndex((i) => i - 1)}
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                        Previous
                                    </Button>

                                    <span className="hidden text-xs text-slate-400 sm:inline">
                                        Tip: Use ← / → keys &amp; 1–4 to answer fast
                                    </span>

                                    {currentIndex < questions.length - 1 ? (
                                        <Button onClick={() => setCurrentIndex((i) => i + 1)}>
                                            Next
                                            <ChevronRight className="h-4 w-4" />
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="success"
                                            onClick={() => setConfirmOpen(true)}
                                        >
                                            Review &amp; Submit
                                            <Send className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            </Card>
                        )}
                    </div>

                    {/* Question Navigator Palette */}
                    <Card className="h-fit p-5">
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            Question Navigator
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Jump directly to any question
                        </p>

                        <div className="mt-4 grid grid-cols-5 gap-2">
                            {questions.map((q, idx) => {
                                const answered = q.selectedOptionIds.length > 0;
                                const isCurrent = idx === currentIndex;
                                return (
                                    <button
                                        key={q._id}
                                        onClick={() => setCurrentIndex(idx)}
                                        className={cn(
                                            "relative flex h-10 w-full items-center justify-center rounded-lg border text-xs font-semibold transition",
                                            isCurrent
                                                ? "border-indigo-600 bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-500/30"
                                                : q.flagged
                                                  ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
                                                  : answered
                                                    ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                                                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
                                        )}
                                    >
                                        {idx + 1}
                                        {q.flagged && (
                                            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800">
                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2">
                                    <span className="h-3 w-3 rounded bg-emerald-400/70" /> Answered
                                </span>
                                <span className="font-semibold text-slate-700 dark:text-slate-200">
                                    {answeredCount}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2">
                                    <span className="h-3 w-3 rounded bg-amber-400/80" /> Flagged
                                </span>
                                <span className="font-semibold text-slate-700 dark:text-slate-200">
                                    {flaggedCount}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-2">
                                    <span className="h-3 w-3 rounded bg-slate-300 dark:bg-slate-700" />{" "}
                                    Unanswered
                                </span>
                                <span className="font-semibold text-slate-700 dark:text-slate-200">
                                    {unansweredCount}
                                </span>
                            </div>
                        </div>

                        <Button
                            className="mt-5 w-full"
                            onClick={() => setConfirmOpen(true)}
                        >
                            Submit Quiz
                        </Button>
                    </Card>
                </div>
            </main>

            {/* Submit Confirmation Modal */}
            <Modal
                open={confirmOpen}
                onClose={() => !submitting && setConfirmOpen(false)}
                title="Submit your quiz?"
            >
                <p className="text-sm text-slate-600 dark:text-slate-400">
                    Once submitted, you won&apos;t be able to change your answers for this attempt.
                </p>

                <div className="my-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs dark:bg-slate-800/60">
                    <div>
                        <p className="text-lg font-bold text-emerald-600">{answeredCount}</p>
                        <p className="text-slate-500">Answered</p>
                    </div>
                    <div>
                        <p className="text-lg font-bold text-amber-600">{flaggedCount}</p>
                        <p className="text-slate-500">Flagged</p>
                    </div>
                    <div>
                        <p className="text-lg font-bold text-rose-600">{unansweredCount}</p>
                        <p className="text-slate-500">Unanswered</p>
                    </div>
                </div>

                {unansweredCount > 0 && (
                    <div className="mb-4 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                            You still have {unansweredCount} unanswered question
                            {unansweredCount === 1 ? "" : "s"}.
                        </span>
                    </div>
                )}

                <div className="flex justify-end gap-2.5">
                    <Button
                        variant="secondary"
                        disabled={submitting}
                        onClick={() => setConfirmOpen(false)}
                    >
                        Keep Working
                    </Button>
                    <Button
                        variant="success"
                        loading={submitting}
                        onClick={() => handleSubmit(false)}
                    >
                        Confirm Submit
                    </Button>
                </div>
            </Modal>
        </div>
    );
};
