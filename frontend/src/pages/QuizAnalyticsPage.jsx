import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
} from "recharts";
import {
    ArrowLeft,
    Users,
    TrendingUp,
    CheckCircle2,
    Clock,
    ShieldAlert,
} from "lucide-react";
import api, { getErrorMessage } from "../lib/api";
import { Badge, Button, Card, Spinner } from "../components/ui";
import { cn, formatDateTime, formatDuration } from "../lib/utils";

export const QuizAnalyticsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get(`/quizzes/${id}/analytics`)
            .then(({ data }) => setData(data.data))
            .catch((err) => {
                toast.error(getErrorMessage(err, "Unable to load analytics"));
                navigate("/studio");
            })
            .finally(() => setLoading(false));
    }, [id, navigate]);

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Spinner className="h-8 w-8" />
            </div>
        );
    }

    if (!data) return null;

    const { quiz, summary, scoreDistribution, questionStats, submissions } = data;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <Link
                        to="/studio"
                        className="mb-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Studio
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {quiz.title} — Analytics
                    </h1>
                </div>
                <Link to={`/studio/${id}/edit`}>
                    <Button variant="secondary" size="sm">Edit Quiz</Button>
                </Link>
            </div>

            {/* Summary KPIs */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    { icon: Users, label: "Total Submissions", value: summary.totalAttempts },
                    { icon: TrendingUp, label: "Average Score", value: `${summary.avgScore}%` },
                    { icon: CheckCircle2, label: "Pass Rate", value: `${summary.passRate}%` },
                    {
                        icon: Clock,
                        label: "Avg Time Taken",
                        value: formatDuration(summary.avgTimeSeconds),
                    },
                ].map((item) => {
                    const Icon = item.icon;
                    return (
                        <Card key={item.label} className="p-5">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium uppercase text-slate-500">
                                    {item.label}
                                </span>
                                <Icon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                                {item.value}
                            </p>
                        </Card>
                    );
                })}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card className="p-5">
                    <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
                        Score Distribution
                    </h2>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={scoreDistribution}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                                <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                                <Tooltip />
                                <Bar dataKey="count" name="Students" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card className="p-5">
                    <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
                        Question Accuracy
                    </h2>
                    <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                        {questionStats.map((qs) => (
                            <div key={qs.questionId} className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="truncate pr-3 font-medium text-slate-700 dark:text-slate-300">
                                        Q{qs.index}. {qs.questionText}
                                    </span>
                                    <span className="shrink-0 font-bold text-slate-900 dark:text-white">
                                        {qs.accuracy}%
                                    </span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                    <div
                                        className={cn(
                                            "h-full rounded-full transition-all",
                                            qs.accuracy >= 70
                                                ? "bg-emerald-500"
                                                : qs.accuracy >= 40
                                                  ? "bg-amber-500"
                                                  : "bg-rose-500",
                                        )}
                                        style={{ width: `${qs.accuracy}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Submissions table */}
            <Card className="overflow-hidden">
                <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                        All Submissions ({submissions.length})
                    </h2>
                </div>
                {submissions.length === 0 ? (
                    <p className="p-8 text-center text-sm text-slate-500">
                        No students have submitted this quiz yet.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/50">
                                <tr>
                                    <th className="px-5 py-3">Student</th>
                                    <th className="px-5 py-3">Score</th>
                                    <th className="px-5 py-3">Result</th>
                                    <th className="px-5 py-3">Time</th>
                                    <th className="px-5 py-3">Tab Switches</th>
                                    <th className="px-5 py-3">Submitted</th>
                                    <th className="px-5 py-3 text-right">Details</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {submissions.map((sub) => (
                                    <tr key={sub._id}>
                                        <td className="px-5 py-3.5">
                                            <p className="font-semibold text-slate-900 dark:text-white">
                                                {sub.studentName}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {sub.studentEmail}
                                            </p>
                                        </td>
                                        <td className="px-5 py-3.5 font-bold">
                                            {sub.percentage}%{" "}
                                            <span className="text-xs font-normal text-slate-500">
                                                ({sub.score}/{sub.totalPoints})
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <Badge
                                                className={
                                                    sub.passed
                                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                        : "bg-rose-50 text-rose-700 border-rose-200"
                                                }
                                            >
                                                {sub.passed ? "Passed" : "Failed"}
                                            </Badge>
                                        </td>
                                        <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">
                                            {formatDuration(sub.timeTakenSeconds)}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={cn(
                                                    "inline-flex items-center gap-1 text-xs font-semibold",
                                                    sub.tabSwitchCount > 0
                                                        ? "text-amber-600"
                                                        : "text-slate-400",
                                                )}
                                            >
                                                {sub.tabSwitchCount > 0 && (
                                                    <ShieldAlert className="h-3.5 w-3.5" />
                                                )}
                                                {sub.tabSwitchCount}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-xs text-slate-500">
                                            {formatDateTime(sub.submittedAt)}
                                        </td>
                                        <td className="px-5 py-3.5 text-right">
                                            <Link
                                                to={`/attempts/${sub._id}/result`}
                                                className="text-xs font-semibold text-indigo-600 hover:text-indigo-500"
                                            >
                                                Inspect →
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </div>
    );
};
