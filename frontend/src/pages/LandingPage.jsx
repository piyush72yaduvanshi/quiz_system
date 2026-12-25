import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    GraduationCap,
    ArrowRight,
    Clock,
    ShieldCheck,
    BarChart3,
    Shuffle,
    CheckCircle2,
    XCircle,
    Sparkles,
    Sun,
    Moon,
    Flag,
    CloudCheck,
    Users,
    PenSquare,
    Trophy,
    ChevronDown,
    Lock,
    Database,
    Mail,
    HardDrive,
    Zap,
    Eye,
    Award,
    BookOpen,
    PlayCircle,
    Menu,
    X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Button, Badge } from "../components/ui";
import { cn } from "../lib/utils";

const DEMO_QUESTION = {
    category: "Data Structures",
    difficulty: "Medium",
    question:
        "What is the average-case time complexity of searching for a key in a balanced Binary Search Tree (BST)?",
    options: [
        { id: "a", label: "O(1) — Constant time", isCorrect: false },
        { id: "b", label: "O(log n) — Logarithmic time", isCorrect: true },
        { id: "c", label: "O(n) — Linear time", isCorrect: false },
        { id: "d", label: "O(n log n) — Linearithmic time", isCorrect: false },
    ],
    explanation:
        "In a balanced BST of height O(log n), each comparison eliminates half of the remaining subtree.",
};

const ROLE_TABS = {
    student: {
        title: "Built for focused exam performance",
        subtitle:
            "Take timed quizzes without distractions, track your score trend over time, and learn from instant answer explanations.",
        points: [
            "Real-time autosave & seamless resume after page refresh",
            "Question navigator palette with Flag-for-Review markers",
            "Keyboard shortcuts (←/→ arrows & 1–4 option selection)",
            "Detailed score breakdown, rank leaderboard & review mode",
        ],
        stats: [
            { label: "Avg. Score", value: "84%", color: "text-emerald-600 dark:text-emerald-400" },
            { label: "Pass Rate", value: "92%", color: "text-indigo-600 dark:text-indigo-400" },
            { label: "Quizzes Won", value: "14", color: "text-violet-600 dark:text-violet-400" },
        ],
    },
    mentor: {
        title: "Author, publish & analyze in minutes",
        subtitle:
            "A complete Quiz Studio to craft MCQ, True/False, and Multi-Select assessments with deep per-question analytics.",
        points: [
            "Interactive builder with points, explanations & duplication",
            "Configure timers, passing score, max attempts & shuffling",
            "Toggle Draft vs. Published instantly with zero downtime",
            "Score distribution charts & tab-switch integrity tracking",
        ],
        stats: [
            { label: "Active Quizzes", value: "12", color: "text-indigo-600 dark:text-indigo-400" },
            { label: "Submissions", value: "486", color: "text-emerald-600 dark:text-emerald-400" },
            { label: "Class Avg", value: "76%", color: "text-amber-600 dark:text-amber-400" },
        ],
    },
    admin: {
        title: "Total visibility & access governance",
        subtitle:
            "Oversee users, roles, platform health, and quiz activity from one clean administrative control plane.",
        points: [
            "Role-based access control (Student, Instructor, Admin)",
            "One-click account activation/deactivation & role changes",
            "Live infrastructure healthchecks (MongoDB, Redis, Mailpit, MinIO)",
            "JWT cookies, bcrypt password hashing & brute-force lockout",
        ],
        stats: [
            { label: "Total Users", value: "1.2k", color: "text-violet-600 dark:text-violet-400" },
            { label: "Services Up", value: "4/4", color: "text-emerald-600 dark:text-emerald-400" },
            { label: "Uptime", value: "99.9%", color: "text-indigo-600 dark:text-indigo-400" },
        ],
    },
};

const FAQS = [
    {
        q: "What happens if a student refreshes the page or runs out of time?",
        a: "Every answer is autosaved to MongoDB instantly, and the randomized question/option order is persisted per attempt. Refreshing resumes exactly where they left off, and the server auto-submits when the timer reaches 00:00.",
    },
    {
        q: "Which question types are supported?",
        a: "QuizMaster supports Single-Choice MCQs, True/False, and Multi-Select questions with customizable point values and optional review explanations.",
    },
    {
        q: "How does anti-cheat and fairness work?",
        a: "Each attempt gets a uniquely shuffled question and option order (stored server-side so answer keys never leak to the browser), plus tab-switch events are logged and shown in instructor analytics.",
    },
    {
        q: "Can I test email verification locally?",
        a: "Yes! Our Docker Compose setup includes Mailpit (SMTP on port 1025 and Web UI on http://localhost:8025), so OTP, welcome, and password reset emails work completely offline.",
    },
    {
        q: "How do I try Student, Instructor, and Admin accounts?",
        a: "Run `npm run seed` in the backend folder, then go to the Sign in page and click any of the Demo Quick Fill buttons (Student, Instructor, or Admin).",
    },
];

const InteractiveQuizPreview = () => {
    const [selected, setSelected] = useState(null);
    const [flagged, setFlagged] = useState(false);
    const [secs, setSecs] = useState(598);

    useEffect(() => {
        const t = setInterval(() => {
            setSecs((s) => (s > 0 ? s - 1 : 598));
        }, 1000);
        return () => clearInterval(t);
    }, []);

    const mins = String(Math.floor(secs / 60)).padStart(2, "0");
    const rem = String(secs % 60).padStart(2, "0");
    const chosenOpt = DEMO_QUESTION.options.find((o) => o.id === selected);

    return (
        <div className="relative mx-auto w-full max-w-lg animate-float-slow">
            {/* Ambient glow */}
            <div className="pointer-events-none absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-tr from-indigo-500/25 via-violet-500/20 to-sky-400/20 blur-2xl dark:from-indigo-500/30 dark:via-violet-500/25" />

            <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl shadow-indigo-500/10 dark:border-slate-800 dark:bg-slate-900">
                {/* Preview topbar */}
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-800/60">
                    <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                        <span className="ml-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                            Live Exam Preview — Try clicking!
                        </span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-mono text-xs font-bold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                        <Clock className="h-3.5 w-3.5" />
                        {mins}:{rem}
                    </div>
                </div>

                {/* Progress bar */}
                <div className="h-1 w-full bg-slate-100 dark:bg-slate-800">
                    <div
                        className="h-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-500"
                        style={{ width: selected ? "80%" : "60%" }}
                    />
                </div>

                {/* Question body */}
                <div className="p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <Badge className="border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                                Q3 of 5
                            </Badge>
                            <Badge className="border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                                {DEMO_QUESTION.difficulty}
                            </Badge>
                        </div>
                        <button
                            type="button"
                            onClick={() => setFlagged(!flagged)}
                            className={cn(
                                "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition",
                                flagged
                                    ? "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                                    : "text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800",
                            )}
                        >
                            <Flag className="h-3 w-3" />
                            {flagged ? "Flagged" : "Flag"}
                        </button>
                    </div>

                    <p className="mt-4 text-sm font-semibold leading-relaxed text-slate-900 sm:text-[15px] dark:text-white">
                        {DEMO_QUESTION.question}
                    </p>

                    <div className="mt-4 space-y-2">
                        {DEMO_QUESTION.options.map((opt, idx) => {
                            const isPicked = selected === opt.id;
                            const showResult = Boolean(selected);
                            const isRight = opt.isCorrect;

                            let style =
                                "border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/40";
                            if (showResult && isRight) {
                                style =
                                    "border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-500/50 dark:bg-emerald-500/15 dark:text-emerald-200";
                            } else if (showResult && isPicked && !isRight) {
                                style =
                                    "border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-500/50 dark:bg-rose-500/15 dark:text-rose-200";
                            }

                            return (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => setSelected(opt.id)}
                                    className={cn(
                                        "flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-all sm:text-sm",
                                        style,
                                    )}
                                >
                                    <span className="flex items-center gap-2.5">
                                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                            {String.fromCharCode(65 + idx)}
                                        </span>
                                        {opt.label}
                                    </span>
                                    {showResult && isRight && (
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                    )}
                                    {showResult && isPicked && !isRight && (
                                        <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* Feedback / Explanation */}
                    {chosenOpt ? (
                        <div
                            className={cn(
                                "mt-4 rounded-xl border p-3 text-xs leading-relaxed animate-fade-in",
                                chosenOpt.isCorrect
                                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200"
                                    : "border-indigo-200 bg-indigo-50/70 text-indigo-900 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-200",
                            )}
                        >
                            <strong>
                                {chosenOpt.isCorrect ? "Spot on! " : "Good try! "}
                            </strong>
                            {DEMO_QUESTION.explanation}
                        </div>
                    ) : (
                        <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400">
                            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                                <CloudCheck className="h-3.5 w-3.5" /> Autosave enabled
                            </span>
                            <span>Click any option to test instant grading</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export const LandingPage = () => {
    const { isAuthenticated } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [activeRole, setActiveRole] = useState("student");
    const [openFaq, setOpenFaq] = useState(0);
    const [mobileMenu, setMobileMenu] = useState(false);

    const roleData = ROLE_TABS[activeRole];

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            {/* Sticky Glass Navbar */}
            <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-lg dark:border-slate-800/80 dark:bg-slate-950/80">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link to="/" className="flex items-center gap-2.5 font-bold tracking-tight">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25">
                            <GraduationCap className="h-5 w-5" />
                        </div>
                        <span className="text-lg">
                            Quiz<span className="text-indigo-600 dark:text-indigo-400">Master</span>
                        </span>
                    </Link>

                    <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex dark:text-slate-300">
                        <a href="#features" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
                            Features
                        </a>
                        <a href="#how-it-works" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
                            How it Works
                        </a>
                        <a href="#roles" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
                            For Roles
                        </a>
                        <a href="#faq" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
                            FAQ
                        </a>
                    </nav>

                    <div className="flex items-center gap-2.5">
                        <button
                            onClick={toggleTheme}
                            aria-label="Toggle theme"
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                        </button>

                        <div className="hidden items-center gap-2 sm:flex">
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
                                        <Button variant="ghost" size="sm">
                                            Sign in
                                        </Button>
                                    </Link>
                                    <Link to="/register">
                                        <Button size="sm">Get started</Button>
                                    </Link>
                                </>
                            )}
                        </div>

                        <button
                            onClick={() => setMobileMenu(!mobileMenu)}
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 md:hidden dark:border-slate-800 dark:text-slate-300"
                        >
                            {mobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Dropdown */}
                {mobileMenu && (
                    <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-slate-950">
                        <div className="flex flex-col space-y-3 text-sm font-medium">
                            <a href="#features" onClick={() => setMobileMenu(false)} className="py-1">Features</a>
                            <a href="#how-it-works" onClick={() => setMobileMenu(false)} className="py-1">How it Works</a>
                            <a href="#roles" onClick={() => setMobileMenu(false)} className="py-1">For Roles</a>
                            <a href="#faq" onClick={() => setMobileMenu(false)} className="py-1">FAQ</a>
                            <div className="flex gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                                {isAuthenticated ? (
                                    <Link to="/dashboard" className="flex-1">
                                        <Button className="w-full" size="sm">Dashboard</Button>
                                    </Link>
                                ) : (
                                    <>
                                        <Link to="/login" className="flex-1">
                                            <Button variant="secondary" className="w-full" size="sm">Sign in</Button>
                                        </Link>
                                        <Link to="/register" className="flex-1">
                                            <Button className="w-full" size="sm">Get started</Button>
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </header>

            {/* HERO SECTION */}
            <section className="relative overflow-hidden border-b border-slate-200/60 dark:border-slate-800/60">
                {/* Subtle grid + radial gradient backdrop */}
                <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(99,102,241,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.06)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,#000_60%,transparent_100%)]" />
                <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_55%_at_50%_-10%,rgba(79,70,229,0.18),transparent)] dark:bg-[radial-gradient(ellipse_80%_55%_at_50%_-10%,rgba(99,102,241,0.28),transparent)]" />

                <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:pb-24 lg:pt-20">
                    {/* Left Copy */}
                    <div className="text-center lg:col-span-6 lg:text-left">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/90 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Next-Gen Online Quiz &amp; Assessment Platform</span>
                        </div>

                        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1] dark:text-white">
                            Assessments that feel{" "}
                            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-sky-400">
                                effortless, fair,
                            </span>{" "}
                            and instant.
                        </h1>

                        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0 dark:text-slate-400">
                            Create timed exams with MCQs, True/False, and Multi-Select questions.
                            Give students a distraction-free test room with live autosave,
                            anti-cheat monitoring, and deep performance analytics.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                            <Link to={isAuthenticated ? "/dashboard" : "/register"}>
                                <Button size="lg" className="px-6 py-3 text-base shadow-lg shadow-indigo-500/25">
                                    {isAuthenticated ? "Open Workspace" : "Launch Free Account"}
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                            <Link to={isAuthenticated ? "/quizzes" : "/login"}>
                                <Button variant="secondary" size="lg" className="px-6 py-3 text-base">
                                    <PlayCircle className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                                    {isAuthenticated ? "Browse Quizzes" : "Try Demo Login"}
                                </Button>
                            </Link>
                        </div>

                        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500 lg:justify-start dark:text-slate-400">
                            {["Server-synced timers", "Auto-grading engine", "Docker Compose ready"].map(
                                (item) => (
                                    <span key={item} className="inline-flex items-center gap-1.5">
                                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                                        {item}
                                    </span>
                                ),
                            )}
                        </div>
                    </div>

                    {/* Right Interactive Preview */}
                    <div className="lg:col-span-6">
                        <InteractiveQuizPreview />
                    </div>
                </div>
            </section>

            {/* STATS BAR */}
            <section className="border-b border-slate-200/70 bg-white dark:border-slate-800/80 dark:bg-slate-900/60">
                <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 md:grid-cols-4 lg:px-8">
                    {[
                        { value: "3 Types", label: "MCQ, True/False & Multi-Select" },
                        { value: "100%", label: "Server-side authoritative grading" },
                        { value: "3 Roles", label: "Student, Instructor & Admin" },
                        { value: "4 Services", label: "MongoDB, Redis, Mailpit & MinIO" },
                    ].map((s) => (
                        <div key={s.label} className="text-center">
                            <p className="text-2xl font-extrabold tracking-tight text-indigo-600 sm:text-3xl dark:text-indigo-400">
                                {s.value}
                            </p>
                            <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-400">
                                {s.label}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* BENTO FEATURES */}
            <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
                <div className="mx-auto mb-14 max-w-2xl text-center">
                    <Badge className="mb-3 border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
                        Platform Capabilities
                    </Badge>
                    <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl dark:text-white">
                        Everything needed for rigorous modern testing
                    </h2>
                    <p className="mt-3 text-slate-600 dark:text-slate-400">
                        Thoughtfully engineered from database schema to live exam UI.
                    </p>
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                    {/* Large card 1 */}
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm transition hover:shadow-md md:col-span-2 dark:border-slate-800 dark:bg-slate-900">
                        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                            <Clock className="h-5 w-5" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                            Distraction-Free Live Exam Room
                        </h3>
                        <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            Authoritative server-synced countdown timer, real-time answer autosave,
                            flag-for-review markers, keyboard shortcuts, and automatic submission
                            the moment time expires.
                        </p>

                        {/* Mini palette visual */}
                        <div className="mt-6 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                            {[
                                { n: 1, cls: "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300" },
                                { n: 2, cls: "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300" },
                                { n: 3, cls: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/20 dark:text-amber-300" },
                                { n: 4, cls: "bg-indigo-600 text-white border-indigo-600 shadow-sm" },
                                { n: 5, cls: "bg-white text-slate-500 border-slate-200 dark:bg-slate-900 dark:border-slate-700" },
                                { n: 6, cls: "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-500/20 dark:text-emerald-300" },
                                { n: 7, cls: "bg-white text-slate-500 border-slate-200 dark:bg-slate-900 dark:border-slate-700" },
                                { n: 8, cls: "bg-white text-slate-500 border-slate-200 dark:bg-slate-900 dark:border-slate-700" },
                            ].map((p) => (
                                <span
                                    key={p.n}
                                    className={cn(
                                        "flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-bold",
                                        p.cls,
                                    )}
                                >
                                    {p.n}
                                </span>
                            ))}
                            <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                <CloudCheck className="h-4 w-4" /> All changes saved
                            </span>
                        </div>
                    </div>

                    {/* Small card 1 */}
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                            <Shuffle className="h-5 w-5" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                            Fair Randomization
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            Unique shuffled question and option orders per attempt, persisted safely
                            across refreshes while keeping answer keys strictly on the server.
                        </p>
                        <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-violet-600 dark:text-violet-400">
                            <Zap className="h-4 w-4" /> Zero answer-key leakage
                        </div>
                    </div>

                    {/* Small card 2 */}
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                            <Eye className="h-5 w-5" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                            Proctoring Telemetry
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            Detects browser tab switches during active exams, warns students in
                            real time, and logs counts directly to instructor analytics.
                        </p>
                        <div className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                            <ShieldCheck className="h-3.5 w-3.5" /> Integrity tracked
                        </div>
                    </div>

                    {/* Large card 2 */}
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm transition hover:shadow-md md:col-span-2 dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                            <div className="max-w-md">
                                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                                    <BarChart3 className="h-5 w-5" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                                    Instant Grading &amp; Actionable Analytics
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                    See score distribution buckets, pass rates, leaderboards, and
                                    per-question accuracy immediately after students submit.
                                </p>
                            </div>

                            {/* Mini bar chart visual */}
                            <div className="flex h-32 items-end gap-2.5 rounded-2xl border border-slate-100 bg-slate-50 px-5 pb-4 pt-6 dark:border-slate-800 dark:bg-slate-800/50">
                                {[28, 46, 68, 92, 60].map((h, i) => (
                                    <div key={i} className="flex flex-col items-center gap-1.5">
                                        <div
                                            className="w-7 rounded-t-lg bg-gradient-to-t from-indigo-600 to-violet-500 transition-all hover:opacity-80"
                                            style={{ height: `${h}px` }}
                                        />
                                        <span className="text-[10px] font-medium text-slate-400">
                                            {["0-20", "21-40", "41-60", "61-80", "81+"][i]}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section
                id="how-it-works"
                className="border-y border-slate-200/70 bg-white py-20 dark:border-slate-800/80 dark:bg-slate-900/40"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mx-auto mb-14 max-w-2xl text-center">
                        <Badge className="mb-3 border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                            Simple Workflow
                        </Badge>
                        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl dark:text-white">
                            From draft to insights in 3 steps
                        </h2>
                    </div>

                    <div className="grid gap-6 md:grid-cols-3">
                        {[
                            {
                                step: "01",
                                icon: PenSquare,
                                title: "Create & Publish",
                                desc: "Build assessments in the Quiz Studio with MCQ, True/False, and Multi-Select questions, time limits, and explanations.",
                            },
                            {
                                step: "02",
                                icon: BookOpen,
                                title: "Attempt Securely",
                                desc: "Students enter a clean exam room with randomized order, live autosave, countdown timer, and tab-switch telemetry.",
                            },
                            {
                                step: "03",
                                icon: Trophy,
                                title: "Grade & Analyze",
                                desc: "Instant automated evaluation generates animated score rings, answer reviews, leaderboards, and instructor analytics.",
                            },
                        ].map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.step}
                                    className="relative rounded-3xl border border-slate-200/80 bg-slate-50/70 p-7 dark:border-slate-800 dark:bg-slate-900"
                                >
                                    <span className="text-4xl font-black text-indigo-100 dark:text-indigo-500/20">
                                        {item.step}
                                    </span>
                                    <div className="mt-3 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-500/25">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                                        {item.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                        {item.desc}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ROLE SHOWCASE */}
            <section id="roles" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
                <div className="mx-auto mb-10 max-w-2xl text-center">
                    <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl dark:text-white">
                        Tailored for every role on campus
                    </h2>
                    <p className="mt-3 text-slate-600 dark:text-slate-400">
                        Switch views to see what QuizMaster unlocks for each user type.
                    </p>
                </div>

                {/* Role Tabs */}
                <div className="mx-auto mb-8 flex w-fit gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    {[
                        { id: "student", label: "Students", icon: GraduationCap },
                        { id: "mentor", label: "Instructors", icon: PenSquare },
                        { id: "admin", label: "Admins", icon: Users },
                    ].map((t) => {
                        const Icon = t.icon;
                        const active = activeRole === t.id;
                        return (
                            <button
                                key={t.id}
                                onClick={() => setActiveRole(t.id)}
                                className={cn(
                                    "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition",
                                    active
                                        ? "bg-indigo-600 text-white shadow-sm"
                                        : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
                                )}
                            >
                                <Icon className="h-4 w-4" />
                                {t.label}
                            </button>
                        );
                    })}
                </div>

                <div className="grid items-center gap-8 rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm md:grid-cols-12 md:p-10 dark:border-slate-800 dark:bg-slate-900">
                    <div className="md:col-span-7">
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                            {roleData.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                            {roleData.subtitle}
                        </p>
                        <ul className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                            {roleData.points.map((pt) => (
                                <li key={pt} className="flex items-start gap-2.5">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                                    <span>{pt}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="grid grid-cols-3 gap-3 md:col-span-5">
                        {roleData.stats.map((st) => (
                            <div
                                key={st.label}
                                className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-slate-50 p-5 text-center dark:border-slate-800 dark:bg-slate-800/50"
                            >
                                <span className={cn("text-2xl font-extrabold", st.color)}>
                                    {st.value}
                                </span>
                                <span className="mt-1 text-[11px] font-medium text-slate-500">
                                    {st.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* INFRASTRUCTURE & SECURITY STRIP */}
            <section className="border-y border-slate-200/70 bg-white py-14 dark:border-slate-800/80 dark:bg-slate-900/40">
                <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
                    <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                        Powered by production-grade infrastructure
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
                        {[
                            { icon: Database, label: "MongoDB 7" },
                            { icon: Zap, label: "Redis 7" },
                            { icon: Mail, label: "Mailpit SMTP" },
                            { icon: HardDrive, label: "MinIO Storage" },
                            { icon: Lock, label: "JWT + bcrypt" },
                            { icon: Award, label: "React 19 + Tailwind v4" },
                        ].map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.label}
                                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                                >
                                    <Icon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                                    {item.label}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section id="faq" className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
                <div className="mb-10 text-center">
                    <h2 className="text-3xl font-extrabold tracking-tight dark:text-white">
                        Frequently asked questions
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        Everything you need to know about running QuizMaster.
                    </p>
                </div>

                <div className="space-y-3">
                    {FAQS.map((item, idx) => {
                        const isOpen = openFaq === idx;
                        return (
                            <div
                                key={item.q}
                                className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900"
                            >
                                <button
                                    type="button"
                                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 dark:text-white"
                                >
                                    <span>{item.q}</span>
                                    <ChevronDown
                                        className={cn(
                                            "h-4 w-4 shrink-0 text-slate-400 transition-transform",
                                            isOpen && "rotate-180 text-indigo-600",
                                        )}
                                    />
                                </button>
                                {isOpen && (
                                    <div className="border-t border-slate-100 px-5 pb-4 pt-3 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
                                        {item.a}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-violet-600 to-indigo-700 px-6 py-16 text-center text-white shadow-xl shadow-indigo-500/20 sm:px-12">
                    <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl" />

                    <h2 className="relative z-10 mx-auto max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
                        Ready to run smarter online quizzes?
                    </h2>
                    <p className="relative z-10 mx-auto mt-3 max-w-xl text-sm text-indigo-100 sm:text-base">
                        Sign in with one click using demo accounts or register as a Student or
                        Instructor in seconds.
                    </p>
                    <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-3">
                        <Link to={isAuthenticated ? "/dashboard" : "/register"}>
                            <Button
                                size="lg"
                                className="bg-white text-indigo-700 hover:bg-indigo-50 shadow-lg px-6 py-3 text-base"
                            >
                                {isAuthenticated ? "Go to Dashboard" : "Get Started Free"}
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        </Link>
                        {!isAuthenticated && (
                            <Link to="/login">
                                <Button
                                    size="lg"
                                    className="border border-white/30 bg-white/10 text-white hover:bg-white/20 shadow-none px-6 py-3 text-base"
                                >
                                    Sign in to Demo
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="border-t border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900/50">
                <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
                    <div className="sm:col-span-2">
                        <div className="flex items-center gap-2.5 font-bold">
                            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
                                <GraduationCap className="h-4 w-4" />
                            </div>
                            <span className="text-base">
                                Quiz<span className="text-indigo-600 dark:text-indigo-400">Master</span>
                            </span>
                        </div>
                        <p className="mt-3 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                            A modern full-stack online quiz &amp; assessment platform built for
                            colleges, instructors, and learners.
                        </p>
                    </div>

                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Platform
                        </p>
                        <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                            <li><a href="#features" className="hover:text-indigo-600">Features</a></li>
                            <li><a href="#how-it-works" className="hover:text-indigo-600">How it Works</a></li>
                            <li><a href="#roles" className="hover:text-indigo-600">For Roles</a></li>
                            <li><a href="#faq" className="hover:text-indigo-600">FAQ</a></li>
                        </ul>
                    </div>

                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Account
                        </p>
                        <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                            <li><Link to="/login" className="hover:text-indigo-600">Sign in</Link></li>
                            <li><Link to="/register" className="hover:text-indigo-600">Create account</Link></li>
                            <li><Link to="/dashboard" className="hover:text-indigo-600">Dashboard</Link></li>
                            <li><Link to="/quizzes" className="hover:text-indigo-600">Browse Quizzes</Link></li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-slate-100 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    © {new Date().getFullYear()} QuizMaster Platform. Crafted for fairness, speed &amp; academic excellence.
                </div>
            </footer>
        </div>
    );
};
