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
import { Badge, Button, Card, Spinner } from "../components/ui";
import { cn, difficultyStyles, formatDate } from "../lib/utils";

const StatCard = ({ icon: Icon, label, value, hint, accent = "indigo" }) => {
    const accents = {
        indigo: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
        emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
        amber: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
        violet: "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400",
    };

    return (
        <Card className="p-5">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {label}
                    </p>
                    <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {value}
                    </p>
                    {hint && (
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {hint}
                        </p>
                    )}
                </div>
                <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl", accents[accent])}>
                    <Icon className="h-5 w-5" />
                </div>
            </div>
        </Card>
    );
};

export const DashboardPage = () => {
    const { user, isMentorOrAdmin, isAdmin } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await api.get("/attempts/dashboard-stats");
                setStats(data.data);
            } catch {
                setStats(null);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Spinner className="h-8 w-8" />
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

    return (
        <div className="space-y-6">
            {/* Header banner */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white shadow-sm sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Hello, {user?.name?.split(" ")[0]}
                    </h1>
                    <p className="mt-1 text-sm text-indigo-100">
                        {isMentorOrAdmin
                            ? "Manage your assessments, monitor submissions, and track learner progress."
                            : `There are ${student.availableQuizzesCount} published quizzes ready for you to explore.`}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                    <Link to="/quizzes">
                        <Button className="bg-white text-indigo-700 hover:bg-indigo-50 shadow-none">
                            <BookOpen className="h-4 w-4" />
                            Browse Quizzes
                        </Button>
                    </Link>
                    {isMentorOrAdmin && (
                        <Link to="/studio/new">
                            <Button className="bg-indigo-500/40 text-white border border-white/25 hover:bg-indigo-500/60 shadow-none">
                                <Plus className="h-4 w-4" />
                                New Quiz
                            </Button>
                        </Link>
                    )}
                </div>
            </div>

            {/* Admin platform bar */}
            {isAdmin && admin && (
                <div className="grid gap-4 sm:grid-cols-3">
                    <StatCard
                        icon={Users}
                        label="Total Platform Users"
                        value={admin.totalUsers}
                        hint="Students, instructors & admins"
                        accent="violet"
                    />
                    <StatCard
                        icon={BookOpen}
                        label="Total Quizzes"
                        value={admin.totalQuizzes}
                        hint="Drafts and published"
                        accent="indigo"
                    />
                    <StatCard
                        icon={FileCheck}
                        label="Completed Attempts"
                        value={admin.totalAttempts}
                        hint="Across all quizzes"
                        accent="emerald"
                    />
                </div>
            )}

            {/* Mentor KPIs */}
            {isMentorOrAdmin && mentor ? (
                <>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            icon={PenSquare}
                            label={isAdmin ? "Managed Quizzes" : "My Quizzes"}
                            value={mentor.totalQuizzes}
                            hint={`${mentor.publishedQuizzes} published`}
                            accent="indigo"
                        />
                        <StatCard
                            icon={FileCheck}
                            label="Total Submissions"
                            value={mentor.totalSubmissions}
                            hint="Graded automatically"
                            accent="emerald"
                        />
                        <StatCard
                            icon={TrendingUp}
                            label="Average Score"
                            value={`${mentor.classAvg}%`}
                            hint="Across all submissions"
                            accent="amber"
                        />
                        <StatCard
                            icon={Award}
                            label="My Attempts"
                            value={student.totalAttempts}
                            hint={`Avg ${student.avgScore}%`}
                            accent="violet"
                        />
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                        <Card className="p-5 lg:col-span-2">
                            <div className="mb-4 flex items-center justify-between">
                                <div>
                                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                                        Quiz Average Performance
                                    </h2>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Average percentage score per quiz
                                    </p>
                                </div>
                                <Link
                                    to="/studio"
                                    className="text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                                >
                                    Open Studio →
                                </Link>
                            </div>
                            {mentor.quizPerformance.length > 0 ? (
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={mentor.quizPerformance}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                                            <Tooltip
                                                contentStyle={{
                                                    borderRadius: "12px",
                                                    border: "1px solid #e2e8f0",
                                                    fontSize: "12px",
                                                }}
                                            />
                                            <Bar dataKey="avgScore" name="Avg Score %" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="flex h-64 items-center justify-center text-sm text-slate-500">
                                    Create a quiz to see performance insights.
                                </div>
                            )}
                        </Card>

                        <Card className="p-5">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                                    Recent Quizzes
                                </h2>
                                <Link to="/studio/new" className="text-xs font-medium text-indigo-600">
                                    + New
                                </Link>
                            </div>
                            <div className="space-y-3">
                                {mentor.recentQuizzes.map((q) => (
                                    <Link
                                        key={q._id}
                                        to={`/studio/${q._id}/analytics`}
                                        className="block rounded-xl border border-slate-100 p-3 transition hover:border-indigo-200 hover:bg-indigo-50/40 dark:border-slate-800 dark:hover:bg-slate-800/60"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <p className="line-clamp-1 text-sm font-medium text-slate-900 dark:text-white">
                                                {q.title}
                                            </p>
                                            <Badge
                                                className={
                                                    q.isPublished
                                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300"
                                                        : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300"
                                                }
                                            >
                                                {q.isPublished ? "Live" : "Draft"}
                                            </Badge>
                                        </div>
                                        <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-500">
                                            <span>{q.totalQuestions} Qs</span>
                                            <span>•</span>
                                            <span>{q.timeLimitMinutes} min</span>
                                        </div>
                                    </Link>
                                ))}
                                {mentor.recentQuizzes.length === 0 && (
                                    <p className="py-8 text-center text-sm text-slate-500">
                                        No quizzes created yet.
                                    </p>
                                )}
                            </div>
                        </Card>
                    </div>
                </>
            ) : (
                /* Student Dashboard */
                <>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            icon={FileCheck}
                            label="Completed Quizzes"
                            value={student.totalAttempts}
                            hint="Total graded attempts"
                            accent="indigo"
                        />
                        <StatCard
                            icon={TrendingUp}
                            label="Average Score"
                            value={`${student.avgScore}%`}
                            hint="Across all attempts"
                            accent="violet"
                        />
                        <StatCard
                            icon={CheckCircle2}
                            label="Pass Rate"
                            value={`${student.passRate}%`}
                            hint={`${student.passedCount} passed`}
                            accent="emerald"
                        />
                        <StatCard
                            icon={BookOpen}
                            label="Available Quizzes"
                            value={student.availableQuizzesCount}
                            hint="Ready to attempt"
                            accent="amber"
                        />
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                        <Card className="p-5 lg:col-span-2">
                            <div className="mb-4">
                                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                                    Performance Trend
                                </h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Your scores across recent quiz attempts
                                </p>
                            </div>
                            {student.scoreTrend.length > 0 ? (
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={student.scoreTrend}>
                                            <defs>
                                                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                                            <Tooltip
                                                contentStyle={{
                                                    borderRadius: "12px",
                                                    border: "1px solid #e2e8f0",
                                                    fontSize: "12px",
                                                }}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="score"
                                                name="Score %"
                                                stroke="#4f46e5"
                                                strokeWidth={2.5}
                                                fill="url(#scoreGrad)"
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <div className="flex h-64 flex-col items-center justify-center gap-3 text-center">
                                    <p className="text-sm text-slate-500">
                                        Complete your first quiz to unlock your score trend chart.
                                    </p>
                                    <Link to="/quizzes">
                                        <Button size="sm">
                                            Explore Quizzes
                                            <ArrowRight className="h-4 w-4" />
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </Card>

                        <Card className="p-5">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                                    Recent Attempts
                                </h2>
                                <Link
                                    to="/history"
                                    className="text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                                >
                                    View all
                                </Link>
                            </div>
                            <div className="space-y-3">
                                {student.recentAttempts.map((att) => (
                                    <Link
                                        key={att._id}
                                        to={`/attempts/${att._id}/result`}
                                        className="block rounded-xl border border-slate-100 p-3 transition hover:border-indigo-200 hover:bg-indigo-50/40 dark:border-slate-800 dark:hover:bg-slate-800/60"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <p className="line-clamp-1 text-sm font-medium text-slate-900 dark:text-white">
                                                {att.quiz?.title || "Quiz"}
                                            </p>
                                            <span
                                                className={cn(
                                                    "text-sm font-bold",
                                                    att.passed
                                                        ? "text-emerald-600 dark:text-emerald-400"
                                                        : "text-rose-600 dark:text-rose-400",
                                                )}
                                            >
                                                {att.percentage}%
                                            </span>
                                        </div>
                                        <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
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
                                    <p className="py-8 text-center text-sm text-slate-500">
                                        No attempts yet. Start a quiz!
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
