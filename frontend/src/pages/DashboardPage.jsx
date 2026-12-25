import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
} from "recharts";
import {
    Award,
    BookOpen,
    CheckCircle2,
    TrendingUp,
    Users,
    FileCheck,
    ArrowRight,
    Plus,
    PenSquare,
    Clock,
} from "lucide-react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Badge, Button, Card, Spinner } from "../components/ui";
import { cn, difficultyStyles, formatDate } from "../lib/utils";

const StatCard = ({ icon: Icon, label, value, hint }) => (
    <Card className="p-5">
        <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {label}
            </p>
            <Icon className="h-4 w-4 text-zinc-400 dark:text-zinc-500" />
        </div>
        <p className="mt-3 font-mono text-2xl font-bold tracking-tight text-zinc-950 tabular-nums dark:text-white">
            {value}
        </p>
        {hint && (
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {hint}
            </p>
        )}
    </Card>
);

export const DashboardPage = () => {
    const { user, isMentorOrAdmin, isAdmin } = useAuth();
    const { theme } = useTheme();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get("/attempts/dashboard-stats")
            .then(({ data }) => setStats(data.data))
            .catch(() => setStats(null))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Spinner className="h-6 w-6" />
            </div>
        );
    }

    const student = stats?.student || {
        totalAttempts: 0,
        avgScore: 0,
        passedCount: 0,
        passRate: 0,
        availableQuizzesCount: 0,
        scoreTrend: [],
        recentAttempts: [],
    };
    const mentor = stats?.mentor;
    const admin = stats?.admin;

    const isDark = theme === "dark";
    const gridColor = isDark ? "#27272a" : "#f4f4f5";
    const tickColor = isDark ? "#71717a" : "#a1a1aa";
    const tooltipStyle = {
        borderRadius: "10px",
        border: `1px solid ${isDark ? "#27272a" : "#e4e4e7"}`,
        backgroundColor: isDark ? "#111113" : "#ffffff",
        color: isDark ? "#fafafa" : "#09090b",
        fontSize: "12px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    };

    return (
        <div className="space-y-6">
            {/* Editorial Minimal Header */}
            <div className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end dark:border-zinc-800/80">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-[26px] dark:text-white">
                        Welcome back, {user?.name}
                    </h1>
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                        {isMentorOrAdmin
                            ? "Monitor quiz activity, submissions, and learner performance at a glance."
                            : `You have ${student.availableQuizzesCount} published quizzes ready to attempt.`}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Link to="/quizzes">
                        <Button variant="secondary" size="sm">
                            <BookOpen className="h-3.5 w-3.5" />
                            Browse Quizzes
                        </Button>
                    </Link>
                    {isMentorOrAdmin && (
                        <Link to="/studio/new">
                            <Button size="sm">
                                <Plus className="h-3.5 w-3.5" />
                                Create Quiz
                            </Button>
                        </Link>
                    )}
                </div>
            </div>

            {/* Admin Overview Strip */}
            {isAdmin && admin && (
                <div className="grid gap-4 sm:grid-cols-3">
                    <StatCard
                        icon={Users}
                        label="Platform Users"
                        value={admin.totalUsers}
                        hint="Students, instructors & admins"
                    />
                    <StatCard
                        icon={BookOpen}
                        label="Total Quizzes"
                        value={admin.totalQuizzes}
                        hint="Drafts and published"
                    />
                    <StatCard
                        icon={FileCheck}
                        label="Graded Attempts"
                        value={admin.totalAttempts}
                        hint="Across all assessments"
                    />
                </div>
            )}

            {isMentorOrAdmin && mentor ? (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            icon={PenSquare}
                            label={isAdmin ? "Managed Quizzes" : "My Quizzes"}
                            value={mentor.totalQuizzes}
                            hint={`${mentor.publishedQuizzes} published live`}
                        />
                        <StatCard
                            icon={FileCheck}
                            label="Total Submissions"
                            value={mentor.totalSubmissions}
                            hint="Graded automatically"
                        />
                        <StatCard
                            icon={TrendingUp}
                            label="Class Average"
                            value={`${mentor.classAvg}%`}
                            hint="Across all submissions"
                        />
                        <StatCard
                            icon={Award}
                            label="My Attempts"
                            value={student.totalAttempts}
                            hint={`Personal avg ${student.avgScore}%`}
                        />
                    </div>

                    <div className="grid gap-5 lg:grid-cols-3">
                        <Card className="p-5 lg:col-span-2">
                            <div className="mb-5 flex items-center justify-between">
                                <div>
                                    <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                                        Quiz Average Performance
                                    </h2>
                                    <p className="text-xs text-zinc-500">
                                        Mean percentage score per assessment
                                    </p>
                                </div>
                                <Link
                                    to="/studio"
                                    className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                                >
                                    Open Studio →
                                </Link>
                            </div>
                            {mentor.quizPerformance.length > 0 ? (
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={mentor.quizPerformance}>
                                            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                                            <XAxis dataKey="name" tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                                            <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                                            <Tooltip contentStyle={tooltipStyle} />
                                            <Bar
                                                dataKey="avgScore"
                                                name="Avg Score %"
                                                fill={isDark ? "#3b82f6" : "#09090b"}
                                                radius={[6, 6, 0, 0]}
                                                maxBarSize={44}
                                            />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="flex h-64 items-center justify-center text-sm text-zinc-500">
                                    Create a quiz to unlock analytics.
                                </div>
                            )}
                        </Card>

                        <Card className="p-5">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                                    Recent Quizzes
                                </h2>
                                <Link to="/studio/new" className="text-xs font-medium text-blue-600 dark:text-blue-400">
                                    + New
                                </Link>
                            </div>
                            <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                                {mentor.recentQuizzes.map((q) => (
                                    <Link
                                        key={q._id}
                                        to={`/studio/${q._id}/analytics`}
                                        className="block py-3 first:pt-0 last:pb-0 transition hover:opacity-80"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <p className="line-clamp-1 text-sm font-medium text-zinc-950 dark:text-white">
                                                {q.title}
                                            </p>
                                            <Badge
                                                className={
                                                    q.isPublished
                                                        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                                        : "border-zinc-500/20 bg-zinc-500/10 text-zinc-600 dark:text-zinc-400"
                                                }
                                            >
                                                {q.isPublished ? "Live" : "Draft"}
                                            </Badge>
                                        </div>
                                        <p className="mt-1 font-mono text-[11px] text-zinc-500">
                                            {q.totalQuestions} Qs · {q.timeLimitMinutes} min
                                        </p>
                                    </Link>
                                ))}
                                {mentor.recentQuizzes.length === 0 && (
                                    <p className="py-8 text-center text-sm text-zinc-500">
                                        No quizzes created yet.
                                    </p>
                                )}
                            </div>
                        </Card>
                    </div>
                </>
            ) : (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            icon={FileCheck}
                            label="Completed Quizzes"
                            value={student.totalAttempts}
                            hint="Total graded attempts"
                        />
                        <StatCard
                            icon={TrendingUp}
                            label="Average Score"
                            value={`${student.avgScore}%`}
                            hint="Across all attempts"
                        />
                        <StatCard
                            icon={CheckCircle2}
                            label="Pass Rate"
                            value={`${student.passRate}%`}
                            hint={`${student.passedCount} passed`}
                        />
                        <StatCard
                            icon={BookOpen}
                            label="Available Quizzes"
                            value={student.availableQuizzesCount}
                            hint="Ready to attempt"
                        />
                    </div>

                    <div className="grid gap-5 lg:grid-cols-3">
                        <Card className="p-5 lg:col-span-2">
                            <div className="mb-5">
                                <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                                    Score Trend
                                </h2>
                                <p className="text-xs text-zinc-500">
                                    Performance across your recent submissions
                                </p>
                            </div>
                            {student.scoreTrend.length > 0 ? (
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={student.scoreTrend}>
                                            <defs>
                                                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.18} />
                                                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                                            <XAxis dataKey="name" tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                                            <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                                            <Tooltip contentStyle={tooltipStyle} />
                                            <Area
                                                type="monotone"
                                                dataKey="score"
                                                name="Score %"
                                                stroke="#2563eb"
                                                strokeWidth={2}
                                                fill="url(#scoreGrad)"
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="flex h-64 flex-col items-center justify-center gap-3 text-center">
                                    <p className="text-sm text-zinc-500">
                                        Complete your first quiz to see your score trend.
                                    </p>
                                    <Link to="/quizzes">
                                        <Button size="sm">
                                            Browse Quizzes
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </Card>

                        <Card className="p-5">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                                    Recent Attempts
                                </h2>
                                <Link
                                    to="/history"
                                    className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                                >
                                    View all
                                </Link>
                            </div>
                            <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                                {student.recentAttempts.map((att) => (
                                    <Link
                                        key={att._id}
                                        to={`/attempts/${att._id}/result`}
                                        className="block py-3 first:pt-0 last:pb-0 transition hover:opacity-80"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <p className="line-clamp-1 text-sm font-medium text-zinc-950 dark:text-white">
                                                {att.quiz?.title || "Quiz"}
                                            </p>
                                            <span
                                                className={cn(
                                                    "font-mono text-sm font-bold tabular-nums",
                                                    att.passed
                                                        ? "text-emerald-600 dark:text-emerald-400"
                                                        : "text-rose-600 dark:text-rose-400",
                                                )}
                                            >
                                                {att.percentage}%
                                            </span>
                                        </div>
                                        <div className="mt-1 flex items-center justify-between text-xs text-zinc-500">
                                            <span className="inline-flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {formatDate(att.submittedAt)}
                                            </span>
                                            {att.quiz?.difficulty && (
                                                <Badge className={cn("py-0 text-[10px] capitalize", difficultyStyles[att.quiz.difficulty])}>
                                                    {att.quiz.difficulty}
                                                </Badge>
                                            )}
                                        </div>
                                    </Link>
                                ))}
                                {student.recentAttempts.length === 0 && (
                                    <p className="py-8 text-center text-sm text-zinc-500">
                                        No attempts yet.
                                    </p>
                                )}
                            </div>
                        </Card>
                    </div>
                </>
            )}
        </div>
    );
};
