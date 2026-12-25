import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, XCircle, Clock, History, ArrowRight } from "lucide-react";
import api from "../lib/api";
import { Badge, Button, Card, EmptyState, Spinner } from "../components/ui";
import { formatDateTime, formatDuration } from "../lib/utils";

export const HistoryPage = () => {
    const [attempts, setAttempts] = useState([]);
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get("/attempts/my")
            .then(({ data }) => setAttempts(data.data.attempts || []))
            .catch(() => setAttempts([]))
            .finally(() => setLoading(false));
    }, []);

    const filtered = attempts.filter((a) => {
        if (filter === "passed") return a.status !== "in-progress" && a.passed;
        if (filter === "failed") return a.status !== "in-progress" && !a.passed;
        if (filter === "active") return a.status === "in-progress";
        return true;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        My Attempts
                    </h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Review past quiz submissions, scores, and detailed explanations.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {[
                        { id: "all", label: "All" },
                        { id: "passed", label: "Passed" },
                        { id: "failed", label: "Failed" },
                        { id: "active", label: "In Progress" },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setFilter(tab.id)}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                                filter === tab.id
                                    ? "bg-indigo-600 text-white"
                                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="flex h-48 items-center justify-center">
                    <Spinner className="h-8 w-8" />
                </div>
            ) : filtered.length === 0 ? (
                <EmptyState
                    icon={History}
                    title="No attempts found"
                    description="Start a quiz from the catalog to build your attempt history."
                    action={
                        <Link to="/quizzes">
                            <Button size="sm">
                                Browse Quizzes
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        </Link>
                    }
                />
            ) : (
                <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                                <tr>
                                    <th className="px-5 py-3.5">Quiz</th>
                                    <th className="px-5 py-3.5">Score</th>
                                    <th className="px-5 py-3.5">Time Taken</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5">Date</th>
                                    <th className="px-5 py-3.5 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {filtered.map((att) => (
                                    <tr
                                        key={att._id}
                                        className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-slate-900 dark:text-white">
                                                {att.quiz?.title || "Deleted Quiz"}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {att.quiz?.category || "—"}
                                            </p>
                                        </td>
                                        <td className="px-5 py-4">
                                            {att.status === "in-progress" ? (
                                                <span className="text-slate-400">—</span>
                                            ) : (
                                                <div>
                                                    <span className="font-bold text-slate-900 dark:text-white">
                                                        {att.percentage}%
                                                    </span>
                                                    <span className="ml-1.5 text-xs text-slate-500">
                                                        ({att.score}/{att.totalPoints})
                                                    </span>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                                            {att.status === "in-progress"
                                                ? "—"
                                                : formatDuration(att.timeTakenSeconds)}
                                        </td>
                                        <td className="px-5 py-4">
                                            {att.status === "in-progress" ? (
                                                <Badge className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300">
                                                    <Clock className="h-3 w-3" /> In Progress
                                                </Badge>
                                            ) : att.passed ? (
                                                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300">
                                                    <CheckCircle2 className="h-3 w-3" /> Passed
                                                </Badge>
                                            ) : (
                                                <Badge className="bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300">
                                                    <XCircle className="h-3 w-3" /> Failed
                                                </Badge>
                                            )}
                                        </td>
                                        <td className="px-5 py-4 text-xs text-slate-500">
                                            {formatDateTime(att.submittedAt || att.startedAt)}
                                        </td>
                                        <td className="px-5 py-4 text-right">
                                            {att.status === "in-progress" ? (
                                                <Link to={`/attempts/${att._id}/take`}>
                                                    <Button size="sm" variant="success">
                                                        Resume
                                                    </Button>
                                                </Link>
                                            ) : (
                                                <Link to={`/attempts/${att._id}/result`}>
                                                    <Button size="sm" variant="secondary">
                                                        Review
                                                    </Button>
                                                </Link>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}
        </div>
    );
};
