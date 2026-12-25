import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
    CheckCircle2,
    XCircle,
    Clock,
    Trophy,
    ArrowLeft,
    ShieldAlert,
    BookOpen,
    RotateCcw,
    Info,
} from "lucide-react";
import api, { getErrorMessage } from "../lib/api";
import { Badge, Button, Card, Spinner } from "../components/ui";
import { cn, formatDateTime, formatDuration } from "../lib/utils";

export const ResultPage = () => {
    const { attemptId } = useParams();
    const navigate = useNavigate();
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get(`/attempts/${attemptId}`)
            .then(({ data }) => {
                if (data.data.attempt) {
                    navigate(`/attempts/${attemptId}/take`, { replace: true });
                    return;
                }
                setResult(data.data.result);
            })
            .catch((err) => {
                toast.error(getErrorMessage(err, "Unable to load result"));
                navigate("/history");
            })
            .finally(() => setLoading(false));
    }, [attemptId, navigate]);

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Spinner className="h-8 w-8" />
            </div>
        );
    }

    if (!result) return null;

    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (result.percentage / 100) * circumference;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                    to="/history"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to attempts
                </Link>
                <div className="flex gap-2">
                    <Link to={`/quizzes/${result.quiz?._id}`}>
                        <Button variant="secondary" size="sm">
                            <RotateCcw className="h-3.5 w-3.5" />
                            Quiz Page
                        </Button>
                    </Link>
                    <Link to="/quizzes">
                        <Button size="sm">
                            <BookOpen className="h-3.5 w-3.5" />
                            More Quizzes
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Hero Score Summary */}
            <Card className="p-6 sm:p-8">
                <div className="flex flex-col items-center gap-8 md:flex-row md:justify-between">
                    <div className="space-y-3 text-center md:text-left">
                        <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
                            {result.passed ? (
                                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 px-3 py-1 text-xs dark:bg-emerald-500/15 dark:text-emerald-300">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Passed Assessment
                                </Badge>
                            ) : (
                                <Badge className="bg-rose-50 text-rose-700 border-rose-200 px-3 py-1 text-xs dark:bg-rose-500/15 dark:text-rose-300">
                                    <XCircle className="h-3.5 w-3.5" />
                                    Below Passing Mark
                                </Badge>
                            )}
                            {result.isAutoSubmitted && (
                                <Badge className="bg-amber-50 text-amber-700 border-amber-200 px-3 py-1 text-xs dark:bg-amber-500/15 dark:text-amber-300">
                                    Auto-submitted
                                </Badge>
                            )}
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                            {result.quiz?.title}
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Submitted on {formatDateTime(result.submittedAt)}
                            {result.student?.name && ` • Candidate: ${result.student.name}`}
                        </p>

                        <div className="grid grid-cols-2 gap-3 pt-3 sm:grid-cols-4">
                            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                                <p className="text-[11px] uppercase text-slate-400">Points</p>
                                <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                                    {result.score} / {result.totalPoints}
                                </p>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                                <p className="text-[11px] uppercase text-slate-400">Correct</p>
                                <p className="mt-1 text-base font-bold text-emerald-600 dark:text-emerald-400">
                                    {result.correctCount} / {result.totalQuestions}
                                </p>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                                <p className="text-[11px] uppercase text-slate-400 flex items-center justify-center md:justify-start gap-1">
                                    <Clock className="h-3 w-3" /> Time
                                </p>
                                <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                                    {formatDuration(result.timeTakenSeconds)}
                                </p>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                                <p className="text-[11px] uppercase text-slate-400 flex items-center justify-center md:justify-start gap-1">
                                    <ShieldAlert className="h-3 w-3" /> Tab Switches
                                </p>
                                <p
                                    className={cn(
                                        "mt-1 text-base font-bold",
                                        result.tabSwitchCount > 0
                                            ? "text-amber-600 dark:text-amber-400"
                                            : "text-slate-900 dark:text-white",
                                    )}
                                >
                                    {result.tabSwitchCount}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Circular Score Ring */}
                    <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
                        <svg className="h-36 w-36 -rotate-90" viewBox="0 0 136 136">
                            <circle
                                cx="68"
                                cy="68"
                                r={radius}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="12"
                                className="text-slate-100 dark:text-slate-800"
                            />
                            <circle
                                cx="68"
                                cy="68"
                                r={radius}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="12"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                strokeDashoffset={strokeDashoffset}
                                className={cn(
                                    "transition-all duration-700",
                                    result.passed
                                        ? "text-emerald-500"
                                        : "text-rose-500",
                                )}
                            />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                                {result.percentage}%
                            </span>
                            <span className="text-[11px] text-slate-500">
                                Pass: {result.quiz?.passingScore}%
                            </span>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Detailed Question Review */}
            {result.canReview && result.review?.length > 0 ? (
                <div className="space-y-4">
                    <div className="flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                            Answer Review
                        </h2>
                    </div>

                    {result.review.map((item, idx) => (
                        <Card key={item.questionId} className="p-5 sm:p-6">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                        Q{idx + 1}
                                    </span>
                                    {item.isCorrect ? (
                                        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300">
                                            <CheckCircle2 className="h-3 w-3" /> Correct (+{item.pointsEarned} pt)
                                        </Badge>
                                    ) : (
                                        <Badge className="bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300">
                                            <XCircle className="h-3 w-3" /> Incorrect (0/{item.points} pt)
                                        </Badge>
                                    )}
                                </div>
                            </div>

                            <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
                                {item.questionText}
                            </h3>

                            <div className="mt-4 space-y-2">
                                {item.options.map((opt) => {
                                    const stateClass = opt.isCorrect
                                        ? "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200"
                                        : opt.isSelected && !opt.isCorrect
                                          ? "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200"
                                          : "border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300";

                                    return (
                                        <div
                                            key={opt._id}
                                            className={cn(
                                                "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm",
                                                stateClass,
                                            )}
                                        >
                                            <span className="font-medium">{opt.text}</span>
                                            <div className="flex shrink-0 items-center gap-2 text-xs font-semibold">
                                                {opt.isSelected && (
                                                    <span className="opacity-80">Your choice</span>
                                                )}
                                                {opt.isCorrect && (
                                                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                                )}
                                                {opt.isSelected && !opt.isCorrect && (
                                                    <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {item.explanation && (
                                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3.5 text-xs leading-relaxed text-indigo-900 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-200">
                                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                                    <span>
                                        <strong>Explanation:</strong> {item.explanation}
                                    </span>
                                </div>
                            )}
                        </Card>
                    ))}
                </div>
            ) : (
                <Card className="p-6 text-center text-sm text-slate-500">
                    The instructor has disabled answer key review for this assessment.
                </Card>
            )}
        </div>
    );
};
