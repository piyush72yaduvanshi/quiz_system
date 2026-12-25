import { Link } from "react-router-dom";
import {
    GraduationCap,
    ArrowRight,
    Clock,
    ShieldCheck,
    BarChart3,
    Shuffle,
    CheckCircle2,
    Sparkles,
    Sun,
    Moon,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Button } from "../components/ui";

const features = [
    {
        icon: Clock,
        title: "Authoritative Timers & Auto-Submit",
        description:
            "Server-synced countdown timers with instant autosave, graceful resume after refresh, and automatic submission when time expires.",
    },
    {
        icon: Shuffle,
        title: "Fair Randomization Engine",
        description:
            "Per-attempt shuffled question and option orders persisted securely so every student gets a fair, unique test experience.",
    },
    {
        icon: ShieldCheck,
        title: "Built-In Proctoring & Roles",
        description:
            "Tab-switch monitoring, role-based access control (Student, Instructor, Admin), OTP verification, and account lockout protection.",
    },
    {
        icon: BarChart3,
        title: "Instant Grading & Deep Analytics",
        description:
            "Automatic evaluation for MCQ, True/False, and Multi-Select questions with score distributions, question accuracy, and leaderboards.",
    },
];

export const LandingPage = () => {
    const { isAuthenticated } = useAuth();
    const { theme, toggleTheme } = useTheme();

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            {/* Navbar */}
            <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link to="/" className="flex items-center gap-2.5 font-bold tracking-tight">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-500/30">
                            <GraduationCap className="h-5 w-5" />
                        </div>
                        <span className="text-lg">
                            Quiz<span className="text-indigo-600 dark:text-indigo-400">Master</span>
                        </span>
                    </Link>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={toggleTheme}
                            aria-label="Toggle theme"
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                        >
                            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                        </button>
                        {isAuthenticated ? (
                            <Link to="/dashboard">
                                <Button size="sm">
                                    Go to Dashboard
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                        ) : (
                            <>
                                <Link to="/login">
                                    <Button variant="ghost" size="sm">Sign in</Button>
                                </Link>
                                <Link to="/register">
                                    <Button size="sm">Get started</Button>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* Hero */}
            <section className="relative overflow-hidden">
                <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(79,70,229,0.16),transparent)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(99,102,241,0.22),transparent)]" />
                <div className="mx-auto max-w-7xl px-4 pb-20 pt-20 text-center sm:px-6 lg:px-8 lg:pt-28">
                    <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Modern Online Assessment Platform</span>
                    </div>

                    <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl dark:text-white">
                        Conduct smarter, fairer{" "}
                        <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
                            online quizzes
                        </span>{" "}
                        with confidence
                    </h1>

                    <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-400">
                        Create timed exams with MCQs, True/False, and Multi-Select questions.
                        Students enjoy a distraction-free test room with live autosave, instant
                        grading, and detailed performance insights.
                    </p>

                    <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                        <Link to={isAuthenticated ? "/dashboard" : "/register"}>
                            <Button size="lg" className="px-6 py-3 text-base">
                                {isAuthenticated ? "Open Workspace" : "Start Free as Student or Teacher"}
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        </Link>
                        {!isAuthenticated && (
                            <Link to="/login">
                                <Button variant="secondary" size="lg" className="px-6 py-3 text-base">
                                    Sign in to account
                                </Button>
                            </Link>
                        )}
                    </div>

                    <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500 dark:text-slate-400">
                        {["MCQ, True/False & Multi-Select", "Auto-Grading & Explanations", "Instructor Analytics Studio"].map((item) => (
                            <div key={item} className="flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
                <div className="mb-12 text-center">
                    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl dark:text-white">
                        Everything needed for rigorous academic testing
                    </h2>
                    <p className="mt-2 text-slate-600 dark:text-slate-400">
                        Engineered end-to-end with security, fairness, and clarity at the core.
                    </p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {features.map((f) => {
                        const Icon = f.icon;
                        return (
                            <div
                                key={f.title}
                                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                            >
                                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                                    <Icon className="h-5 w-5" />
                                </div>
                                <h3 className="font-semibold text-slate-900 dark:text-white">
                                    {f.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                    {f.description}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-slate-200/80 bg-white py-8 dark:border-slate-800 dark:bg-slate-900/50">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8 dark:text-slate-400">
                    <p>© {new Date().getFullYear()} QuizMaster Platform. Built for academic excellence.</p>
                    <div className="flex items-center gap-4">
                        <Link to="/login" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                            Sign in
                        </Link>
                        <Link to="/register" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                            Register
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
};
