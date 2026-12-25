import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
    Search,
    Clock,
    HelpCircle,
    Target,
    PlayCircle,
    RotateCcw,
    CheckCircle2,
    BookOpen,
    Trophy,
} from "lucide-react";
import api from "../lib/api";
import { Badge, Button, Card, EmptyState, Spinner } from "../components/ui";
import { cn, difficultyStyles } from "../lib/utils";

export const QuizzesPage = () => {
    const [quizzes, setQuizzes] = useState([]);
    const [categories, setCategories] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("all");
    const [difficulty, setDifficulty] = useState("all");
    const [loading, setLoading] = useState(true);

    const fetchQuizzes = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (search.trim()) params.search = search.trim();
            if (category !== "all") params.category = category;
            if (difficulty !== "all") params.difficulty = difficulty;
            const { data } = await api.get("/quizzes", { params });
            setQuizzes(data.data.quizzes || []);
        } catch {
            setQuizzes([]);
        } finally {
            setLoading(false);
        }
    }, [search, category, difficulty]);

    useEffect(() => {
        api.get("/quizzes/categories")
            .then(({ data }) => setCategories(data.data.categories || []))
            .catch(() => setCategories([]));
    }, []);

    useEffect(() => {
        const timer = setTimeout(fetchQuizzes, 200);
        return () => clearTimeout(timer);
    }, [fetchQuizzes]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Browse Quizzes
                    </h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Choose an assessment, test your knowledge, and climb the leaderboard.
                    </p>
                </div>
            </div>

            {/* Filters */}
            <Card className="p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center">
                    <div className="relative flex-1">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search quizzes by title, topic, or tag..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100"
                        />
                    </div>

                    <select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                        <option value="all">All difficulties</option>
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                    </select>
                </div>

                {categories.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                        {["all", ...categories].map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setCategory(cat)}
                                className={cn(
                                    "rounded-full px-3.5 py-1 text-xs font-medium transition",
                                    category === cat
                                        ? "bg-indigo-600 text-white shadow-sm"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700",
                                )}
                            >
                                {cat === "all" ? "All Categories" : cat}
                            </button>
                        ))}
                    </div>
                )}
            </Card>

            {/* Quiz Grid */}
            {loading ? (
                <div className="flex h-48 items-center justify-center">
                    <Spinner className="h-8 w-8" />
                </div>
            ) : quizzes.length === 0 ? (
                <EmptyState
                    icon={BookOpen}
                    title="No quizzes found"
                    description="Try adjusting your search query or category filter."
                />
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {quizzes.map((quiz) => {
                        const myStats = quiz.myStats || {};
                        const hasActive = Boolean(myStats.activeAttemptId);
                        const attemptsLeft =
                            quiz.maxAttempts === 0
                                ? "Unlimited"
                                : Math.max(0, quiz.maxAttempts - (myStats.attemptsUsed || 0));

                        return (
                            <Card
                                key={quiz._id}
                                className="flex flex-col justify-between p-5 transition hover:-translate-y-0.5 hover:shadow-md"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                                            {quiz.category}
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                            {!quiz.isPublished && (
                                                <Badge className="bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300">
                                                    Draft
                                                </Badge>
                                            )}
                                            <Badge className={cn("capitalize", difficultyStyles[quiz.difficulty])}>
                                                {quiz.difficulty}
                                            </Badge>
                                        </div>
                                    </div>

                                    <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-white">
                                        {quiz.title}
                                    </h3>
                                    <p className="mt-1.5 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
                                        {quiz.description || "Test your mastery on this subject."}
                                    </p>

                                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800/60">
                                        <div>
                                            <div className="flex items-center justify-center gap-1 text-slate-400">
                                                <HelpCircle className="h-3.5 w-3.5" />
                                            </div>
                                            <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                                                {quiz.totalQuestions}
                                            </p>
                                            <p className="text-[10px] text-slate-500">Questions</p>
                                        </div>
                                        <div>
                                            <div className="flex items-center justify-center gap-1 text-slate-400">
                                                <Clock className="h-3.5 w-3.5" />
                                            </div>
                                            <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                                                {quiz.timeLimitMinutes}m
                                            </p>
                                            <p className="text-[10px] text-slate-500">Duration</p>
                                        </div>
                                        <div>
                                            <div className="flex items-center justify-center gap-1 text-slate-400">
                                                <Target className="h-3.5 w-3.5" />
                                            </div>
                                            <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                                                {quiz.passingScore}%
                                            </p>
                                            <p className="text-[10px] text-slate-500">Pass Mark</p>
                                        </div>
                                    </div>

                                    {myStats.bestScore !== null && myStats.bestScore !== undefined && (
                                        <div className="mt-3 flex items-center justify-between text-xs">
                                            <span className="inline-flex items-center gap-1 text-slate-500">
                                                <Trophy className="h-3.5 w-3.5 text-amber-500" />
                                                Best score:{" "}
                                                <strong className="text-slate-800 dark:text-slate-200">
                                                    {myStats.bestScore}%
                                                </strong>
                                            </span>
                                            {myStats.hasPassed && (
                                                <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                                    Passed
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                                    <span className="text-xs text-slate-500">
                                        {attemptsLeft === "Unlimited"
                                            ? "Unlimited tries"
                                            : `${attemptsLeft} attempt${attemptsLeft === 1 ? "" : "s"} left`}
                                    </span>
                                    <Link to={`/quizzes/${quiz._id}`}>
                                        <Button size="sm" variant={hasActive ? "success" : "primary"}>
                                            {hasActive ? (
                                                <>
                                                    <RotateCcw className="h-3.5 w-3.5" />
                                                    Resume
                                                </>
                                            ) : (
                                                <>
                                                    <PlayCircle className="h-3.5 w-3.5" />
                                                    View Quiz
                                                </>
                                            )}
                                        </Button>
                                    </Link>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
