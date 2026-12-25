import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
    ArrowLeft,
    Clock,
    HelpCircle,
    Target,
    Shuffle,
    ShieldAlert,
    PlayCircle,
    RotateCcw,
    Trophy,
    CheckCircle2,
    XCircle,
    PenSquare,
    BarChart3,
} from "lucide-react";
import api, { getErrorMessage } from "../lib/api";
import { Badge, Button, Card, Spinner } from "../components/ui";
import { cn, difficultyStyles, formatDateTime, formatDuration } from "../lib/utils";

export const QuizDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [quiz, setQuiz] = useState(null);
    const [leaderboard, setLeaderboard] = useState([]);
    const [loading, setLoading] = useState(true);
    const [starting, setStarting] = useState(false);

    useEffect(() => {
        const load = async () => {
            try {
                const [qRes, lRes] = await Promise.all([
                    api.get(`/quizzes/${id}`),
                    api.get(`/quizzes/${id}/leaderboard`).catch(() => ({ data: { data: { leaderboard: [] } } })),
                ]);
                setQuiz(qRes.data.data.quiz);
                setLeaderboard(lRes.data.data.leaderboard || []);
            } catch (err) {
                toast.error(getErrorMessage(err, "Quiz not found"));
                navigate("/quizzes");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id, navigate]);

    const handleStart = async () => {
        setStarting(true);
        try {
            const { data } = await api.post(`/attempts/start/${id}`);
            const attemptId = data.data.attempt._id;
            navigate(`/attempts/${attemptId}/take`);
        } catch (err) {
            toast.error(getErrorMessage(err, "Unable to start quiz"));
        } finally {
            setStarting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Spinner className="h-8 w-8" />
            </div>
        );
    }

    if (!quiz) return null;

    const attemptsRemaining =
        quiz.maxAttempts === 0
            ? "Unlimited"
            : Math.max(0, quiz.maxAttempts - (quiz.attemptsUsed || 0));

    return (
        <div className="space-y-6">
            <Link
                to="/quizzes"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to quizzes
            </Link>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Main overview */}
                <div className="space-y-6 lg:col-span-2">
                    <Card className="p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                                    {quiz.category}
                                </span>
                                <Badge className={cn("capitalize", difficultyStyles[quiz.difficulty])}>
                                    {quiz.difficulty}
                                </Badge>
                                {!quiz.isPublished && (
                                    <Badge className="bg-slate-100 text-slate-600 border-slate-200">
                                        Draft
                                    </Badge>
                                )}
                            </div>
                            {quiz.canManage && (
                                <div className="flex gap-2">
                                    <Link to={`/studio/${quiz._id}/edit`}>
                                        <Button variant="secondary" size="sm">
                                            <PenSquare className="h-3.5 w-3.5" />
                                            Edit
                                        </Button>
                                    </Link>
                                    <Link to={`/studio/${quiz._id}/analytics`}>
                                        <Button variant="secondary" size="sm">
                                            <BarChart3 className="h-3.5 w-3.5" />
                                            Analytics
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </div>

                        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                            {quiz.title}
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            {quiz.description || "Read the instructions carefully before starting your attempt."}
                        </p>

                        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {[
                                { icon: HelpCircle, label: "Questions", value: quiz.totalQuestions },
                                { icon: Clock, label: "Time Limit", value: `${quiz.timeLimitMinutes} min` },
                                { icon: Target, label: "Passing Score", value: `${quiz.passingScore}%` },
                                { icon: Trophy, label: "Total Points", value: quiz.totalPoints },
                            ].map((item) => {
                                const Icon = item.icon;
                                return (
                                    <div
                                        key={item.label}
                                        className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
                                    >
                                        <Icon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                                        <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                                            {item.value}
                                        </p>
                                        <p className="text-xs text-slate-500">{item.label}</p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Instructions */}
                        <div className="mt-6 rounded-xl border border-amber-200/80 bg-amber-50/70 p-4 dark:border-amber-500/20 dark:bg-amber-500/10">
                            <h3 className="text-sm font-semibold text-amber-900 dark:text-amber-300">
                                Assessment Rules
                            </h3>
                            <ul className="mt-2 space-y-1.5 text-xs text-amber-800 dark:text-amber-200/90">
                                <li className="flex items-center gap-2">
                                    <Clock className="h-3.5 w-3.5 shrink-0" />
                                    <span>
                                        The timer starts immediately and auto-submits when time reaches 00:00.
                                    </span>
                                </li>
                                {(quiz.shuffleQuestions || quiz.shuffleOptions) && (
                                    <li className="flex items-center gap-2">
                                        <Shuffle className="h-3.5 w-3.5 shrink-0" />
                                        <span>Questions and answer choices are randomized per attempt.</span>
                                    </li>
                                )}
                                <li className="flex items-center gap-2">
                                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                                    <span>Switching browser tabs is recorded and visible to the instructor.</span>
                                </li>
                            </ul>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 dark:border-slate-800">
                            <div className="text-sm text-slate-500 dark:text-slate-400">
                                Attempts remaining:{" "}
                                <strong className="text-slate-900 dark:text-white">
                                    {attemptsRemaining}
                                </strong>
                                {quiz.createdBy?.name && (
                                    <span className="ml-3">• Created by {quiz.createdBy.name}</span>
                                )}
                            </div>
                            <Button
                                size="lg"
                                loading={starting}
                                disabled={!quiz.canStartAttempt && !quiz.canManage}
                                variant={quiz.activeAttemptId ? "success" : "primary"}
                                onClick={handleStart}
                            >
                                {quiz.activeAttemptId ? (
                                    <>
                                        <RotateCcw className="h-4 w-4" />
                                        Resume Attempt
                                    </>
                                ) : (
                                    <>
                                        <PlayCircle className="h-4 w-4" />
                                        {quiz.canStartAttempt || quiz.canManage
                                            ? "Start Quiz"
                                            : "Max Attempts Reached"}
                                    </>
                                )}
                            </Button>
                        </div>
                    </Card>

                    {/* My previous attempts */}
                    {quiz.myAttempts && quiz.myAttempts.length > 0 && (
                        <Card className="p-5">
                            <h2 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
                                Your Previous Attempts
                            </h2>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-slate-100 text-xs uppercase text-slate-400 dark:border-slate-800">
                                        <tr>
                                            <th className="py-2.5 pr-4">Date</th>
                                            <th className="py-2.5 pr-4">Score</th>
                                            <th className="py-2.5 pr-4">Time</th>
                                            <th className="py-2.5 pr-4">Status</th>
                                            <th className="py-2.5 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {quiz.myAttempts.map((att) => (
                                            <tr key={att._id}>
                                                <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                                                    {formatDateTime(att.submittedAt)}
                                                </td>
                                                <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                                                    {att.percentage}% ({att.score}/{att.totalPoints})
                                                </td>
                                                <td className="py-3 pr-4 text-slate-500">
                                                    {formatDuration(att.timeTakenSeconds)}
                                                </td>
                                                <td className="py-3 pr-4">
                                                    {att.passed ? (
                                                        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300">
                                                            <CheckCircle2 className="h-3 w-3" /> Passed
                                                        </Badge>
                                                    ) : (
                                                        <Badge className="bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300">
                                                            <XCircle className="h-3 w-3" /> Failed
                                                        </Badge>
                                                    )}
                                                </td>
                                                <td className="py-3 text-right">
                                                    <Link
                                                        to={`/attempts/${att._id}/result`}
                                                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                                                    >
                                                        Review →
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    )}
                </div>

                {/* Leaderboard */}
                <Card className="h-fit p-5">
                    <div className="mb-4 flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-amber-500" />
                        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                            Leaderboard
                        </h2>
                    </div>

                    {leaderboard.length === 0 ? (
                        <p className="py-8 text-center text-sm text-slate-500">
                            Be the first to top the leaderboard!
                        </p>
                    ) : (
                        <div className="space-y-2.5">
                            {leaderboard.slice(0, 10).map((entry) => (
                                <div
                                    key={entry.userId}
                                    className={cn(
                                        "flex items-center justify-between rounded-xl border p-3",
                                        entry.isCurrentUser
                                            ? "border-indigo-200 bg-indigo-50/70 dark:border-indigo-500/30 dark:bg-indigo-500/10"
                                            : "border-slate-100 dark:border-slate-800",
                                    )}
                                >
                                    <div className="flex items-center gap-3">
                                        <span
                                            className={cn(
                                                "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold",
                                                entry.rank === 1
                                                    ? "bg-amber-100 text-amber-700"
                                                    : entry.rank === 2
                                                      ? "bg-slate-200 text-slate-700"
                                                      : entry.rank === 3
                                                        ? "bg-orange-100 text-orange-700"
                                                        : "bg-slate-100 text-slate-500 dark:bg-slate-800",
                                            )}
                                        >
                                            {entry.rank}
                                        </span>
                                        <div>
                                            <p className="text-sm font-medium text-slate-900 dark:text-white">
                                                {entry.name} {entry.isCurrentUser && "(You)"}
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                                {formatDuration(entry.timeTakenSeconds)}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                                        {entry.percentage}%
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
};
