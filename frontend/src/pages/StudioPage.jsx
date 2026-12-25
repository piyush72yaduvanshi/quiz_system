import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
    Plus,
    PenSquare,
    Trash2,
    BarChart3,
    Globe,
    EyeOff,
    Clock,
    HelpCircle,
    Users,
} from "lucide-react";
import api, { getErrorMessage } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Badge, Button, Card, EmptyState, Modal, Spinner } from "../components/ui";
import { cn, difficultyStyles } from "../lib/utils";

export const StudioPage = () => {
    const { isAdmin } = useAuth();
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const loadQuizzes = async () => {
        setLoading(true);
        try {
            const { data } = await api.get("/quizzes", {
                params: isAdmin ? {} : { mine: "true" },
            });
            setQuizzes(data.data.quizzes || []);
        } catch (err) {
            toast.error(getErrorMessage(err, "Failed to load quizzes"));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadQuizzes();
    }, []);

    const handleTogglePublish = async (quiz) => {
        try {
            const { data } = await api.patch(`/quizzes/${quiz._id}/publish`, {
                isPublished: !quiz.isPublished,
            });
            toast.success(data.message);
            setQuizzes((prev) =>
                prev.map((q) =>
                    q._id === quiz._id ? { ...q, isPublished: !q.isPublished } : q,
                ),
            );
        } catch (err) {
            toast.error(getErrorMessage(err, "Could not update quiz status"));
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await api.delete(`/quizzes/${deleteTarget._id}`);
            toast.success("Quiz deleted");
            setQuizzes((prev) => prev.filter((q) => q._id !== deleteTarget._id));
            setDeleteTarget(null);
        } catch (err) {
            toast.error(getErrorMessage(err, "Delete failed"));
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Quiz Studio
                    </h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Create, edit, publish, and analyze your assessments.
                    </p>
                </div>
                <Link to="/studio/new">
                    <Button>
                        <Plus className="h-4 w-4" />
                        Create New Quiz
                    </Button>
                </Link>
            </div>

            {loading ? (
                <div className="flex h-48 items-center justify-center">
                    <Spinner className="h-8 w-8" />
                </div>
            ) : quizzes.length === 0 ? (
                <EmptyState
                    icon={PenSquare}
                    title="No quizzes yet"
                    description="Build your first timed quiz with MCQs, True/False, and Multi-Select questions."
                    action={
                        <Link to="/studio/new">
                            <Button>
                                <Plus className="h-4 w-4" />
                                Create Quiz
                            </Button>
                        </Link>
                    }
                />
            ) : (
                <div className="grid gap-4">
                    {quizzes.map((quiz) => (
                        <Card
                            key={quiz._id}
                            className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                        >
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge
                                        className={
                                            quiz.isPublished
                                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300"
                                                : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300"
                                        }
                                    >
                                        {quiz.isPublished ? "Published" : "Draft"}
                                    </Badge>
                                    <Badge className={cn("capitalize", difficultyStyles[quiz.difficulty])}>
                                        {quiz.difficulty}
                                    </Badge>
                                    <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                                        {quiz.category}
                                    </span>
                                </div>

                                <h3 className="mt-2 truncate text-base font-bold text-slate-900 dark:text-white">
                                    {quiz.title}
                                </h3>

                                <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                                    <span className="inline-flex items-center gap-1">
                                        <HelpCircle className="h-3.5 w-3.5" />
                                        {quiz.totalQuestions} questions
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <Clock className="h-3.5 w-3.5" />
                                        {quiz.timeLimitMinutes} min
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <Users className="h-3.5 w-3.5" />
                                        {quiz.submissionCount || 0} submissions
                                    </span>
                                    {quiz.submissionCount > 0 && (
                                        <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                                            Avg: {quiz.avgScore}%
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => handleTogglePublish(quiz)}
                                >
                                    {quiz.isPublished ? (
                                        <>
                                            <EyeOff className="h-3.5 w-3.5" /> Unpublish
                                        </>
                                    ) : (
                                        <>
                                            <Globe className="h-3.5 w-3.5" /> Publish
                                        </>
                                    )}
                                </Button>
                                <Link to={`/studio/${quiz._id}/analytics`}>
                                    <Button size="sm" variant="secondary">
                                        <BarChart3 className="h-3.5 w-3.5" /> Analytics
                                    </Button>
                                </Link>
                                <Link to={`/studio/${quiz._id}/edit`}>
                                    <Button size="sm" variant="secondary">
                                        <PenSquare className="h-3.5 w-3.5" /> Edit
                                    </Button>
                                </Link>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/10"
                                    onClick={() => setDeleteTarget(quiz)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            <Modal
                open={Boolean(deleteTarget)}
                onClose={() => !deleting && setDeleteTarget(null)}
                title="Delete quiz?"
            >
                <p className="text-sm text-slate-600 dark:text-slate-400">
                    This will permanently delete <strong>{deleteTarget?.title}</strong> and all
                    associated student attempts. This action cannot be undone.
                </p>
                <div className="mt-5 flex justify-end gap-2">
                    <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
                        Cancel
                    </Button>
                    <Button variant="danger" loading={deleting} onClick={handleDelete}>
                        Delete permanently
                    </Button>
                </div>
            </Modal>
        </div>
    );
};
