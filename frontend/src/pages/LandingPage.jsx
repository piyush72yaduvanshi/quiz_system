import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    Command,
    ArrowRight,
    ArrowUpRight,
    Clock,
    ShieldCheck,
    BarChart3,
    Shuffle,
    CheckCircle2,
    XCircle,
    Sun,
    Moon,
    Flag,
    CloudCheck,
    Users,
    PenSquare,
    Trophy,
    ChevronDown,
    Database,
    Zap,
    Mail,
    HardDrive,
    Lock,
    Eye,
    BookOpen,
    Play,
    Menu,
    X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Button, Badge } from "../components/ui";
import { cn } from "../lib/utils";

const DEMO_QUESTION = {
    question:
        "What is the average-case time complexity of searching for a key in a balanced Binary Search Tree?",
    options: [
        { id: "a", label: "O(1) — Constant time", isCorrect: false },
        { id: "b", label: "O(log n) — Logarithmic time", isCorrect: true },
        { id: "c", label: "O(n) — Linear time", isCorrect: false },
        { id: "d", label: "O(n log n) — Linearithmic time", isCorrect: false },
    ],
    explanation:
        "Each comparison halves the remaining search space in a balanced tree of height O(log n).",
};

const ROLE_DATA = {
    student: {
        label: "Students",
        heading: "Zero distractions when every second counts.",
        copy: "Enter a calm, keyboard-first test room that saves every click automatically, survives refreshes, and turns every submission into clear learning feedback.",
        points: [
            "Real-time server-synced timer with automatic submission at 00:00",
            "Question navigator palette with flag-for-review states",
            "Keyboard navigation (←/→ arrows and 1–4 option selection)",
            "Score breakdown, rank leaderboard & explanation review",
        ],
        metrics: [
            { label: "Avg Score", value: "84%" },
            { label: "Pass Rate", value: "92%" },
            { label: "Autosave", value: "<50ms" },
        ],
    },
    mentor: {
        label: "Instructors",
        heading: "Author, publish, and analyze in minutes.",
        copy: "A focused Quiz Studio for creating MCQ, True/False, and Multi-Select assessments with granular controls over timing, attempts, and grading.",
        points: [
            "Structured question builder with points & optional explanations",
            "Per-attempt randomization for questions and answer choices",
            "Instant Draft / Published workflow without breaking active attempts",
            "Score distribution charts, question accuracy & tab-switch logs",
        ],
        metrics: [
            { label: "Question Types", value: "3" },
            { label: "Grading", value: "Auto" },
            { label: "Analytics", value: "Live" },
        ],
    },
    admin: {
        label: "Admins",
        heading: "Clear governance across your entire platform.",
        copy: "Monitor user accounts, manage role permissions, and track infrastructure health from a single, auditable workspace.",
        points: [
            "Role-based access control for Students, Instructors & Admins",
            "One-click account activation, deactivation & role updates",
            "Live healthcheck API covering MongoDB, Redis, Mailpit & MinIO",
            "JWT cookies, bcrypt hashing & brute-force login lockout",
        ],
        metrics: [
            { label: "Services", value: "4/4" },
            { label: "Auth", value: "JWT" },
            { label: "Lockout", value: "5 tries" },
        ],
    },
};

const FAQS = [
    {
        q: "What happens if a student refreshes mid-exam or runs out of time?",
        a: "Answers and the attempt's randomized question order are persisted in MongoDB. Refreshing resumes seamlessly, and the server auto-submits the attempt as soon as the countdown reaches zero.",
    },
    {
        q: "Which question formats does QuizMaster support?",
        a: "Single-Choice MCQs, True/False, and Multi-Select questions — each with custom point values and optional explanations displayed during answer review.",
    },
    {
        q: "How do answer keys stay secure during an active attempt?",
        a: "The API never sends `isCorrect` or `explanation` fields to students while a quiz is in progress. Grading happens strictly on the server after submission.",
    },
    {
        q: "Does email verification work offline in development?",
        a: "Yes. The included Docker Compose stack runs Mailpit (SMTP on port 1025, Web UI on http://localhost:8025) so OTP, welcome, and reset emails are captured locally.",
    },
];

const LiveExamPreview = () => {
    const [selected, setSelected] = useState(null);
    const [flagged, setFlagged] = useState(false);
    const [secs, setSecs] = useState(894);

    useEffect(() => {
        const t = setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 894)), 1000);
        return () => clearInterval(t);
    }, []);

    const mm = String(Math.floor(secs / 60)).padStart(2, "0");
    const ss = String(secs % 60).padStart(2, "0");
    const picked = DEMO_QUESTION.options.find((o) => o.id === selected);

    return (
        <div className="relative mx-auto w-full max-w-[520px] transition-transform duration-300 hover:-translate-y-0.5">
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_24px_60px_-20px_rgba(9,9,11,0.12)] dark:border-zinc-800 dark:bg-[#111113] dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]">
                {/* Chrome bar */}
                <div className="flex items-center justify-between border-b border-zinc-100 bg-zinc-50/70 px-4 py-3 dark:border-zinc-800/80 dark:bg-zinc-900/60">
                    <div className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                        <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                        <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                        <span className="ml-2 font-mono text-[11px] text-zinc-400">
                            dsa-mastery / q3
                        </span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-800 tabular-nums dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                        <Clock className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                        {mm}:{ss}
                    </div>
                </div>

                {/* Progress hairline */}
                <div className="h-[2px] w-full bg-zinc-100 dark:bg-zinc-800">
                    <div
                        className="h-full bg-blue-600 transition-all duration-500 dark:bg-blue-500"
                        style={{ width: selected ? "80%" : "60%" }}
                    />
                </div>

                <div className="p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] font-semibold text-zinc-500">
                                QUESTION 03 / 05
                            </span>
                            <Badge className="border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400">
                                2 pts
                            </Badge>
                        </div>
                        <button
                            type="button"
                            onClick={() => setFlagged(!flagged)}
                            className={cn(
                                "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition",
                                flagged
                                    ? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                                    : "text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800",
                            )}
                        >
                            <Flag className="h-3 w-3" />
                            {flagged ? "Flagged" : "Flag"}
                        </button>
                    </div>

                    <p className="mt-4 text-[15px] font-semibold leading-snug text-zinc-950 dark:text-white">
                        {DEMO_QUESTION.question}
                    </p>

                    <div className="mt-4 space-y-2">
                        {DEMO_QUESTION.options.map((opt, idx) => {
                            const isPicked = selected === opt.id;
                            const show = Boolean(selected);
                            let cls =
                                "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:border-zinc-600";
                            if (show && opt.isCorrect) {
                                cls =
                                    "border-emerald-500/40 bg-emerald-500/8 text-emerald-900 dark:text-emerald-200";
                            } else if (show && isPicked && !opt.isCorrect) {
                                cls =
                                    "border-rose-500/40 bg-rose-500/8 text-rose-900 dark:text-rose-200";
                            }

                            return (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => setSelected(opt.id)}
                                    className={cn(
                                        "flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-[13px] font-medium transition-all",
                                        cls,
                                    )}
                                >
                                    <span className="flex items-center gap-3">
                                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-zinc-200 bg-zinc-50 font-mono text-[10px] font-bold text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                                            {String.fromCharCode(65 + idx)}
                                        </span>
                                        {opt.label}
                                    </span>
                                    {show && opt.isCorrect && (
                                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                    )}
                                    {show && isPicked && !opt.isCorrect && (
                                        <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    <div className="mt-4 min-h-[44px]">
                        {picked ? (
                            <div
                                className={cn(
                                    "rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed animate-fade-in",
                                    picked.isCorrect
                                        ? "border-emerald-500/25 bg-emerald-500/8 text-emerald-900 dark:text-emerald-200"
                                        : "border-blue-500/25 bg-blue-500/8 text-blue-900 dark:text-blue-200",
                                )}
                            >
                                <strong>{picked.isCorrect ? "Correct. " : "Explanation: "}</strong>
                                {DEMO_QUESTION.explanation}
                            </div>
                        ) : (
                            <div className="flex items-center justify-between border-t border-zinc-100 pt-3 text-[11px] text-zinc-400 dark:border-zinc-800/80">
                                <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                                    <CloudCheck className="h-3.5 w-3.5" /> Autosaved
                                </span>
                                <span>Click an option to preview instant grading</span>
                            </div>
                        )}
                    </div>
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
    const [menuOpen, setMenuOpen] = useState(false);

    const role = ROLE_DATA[activeRole];

    return (
        <div className="min-h-screen bg-[#FAFAFA] text-zinc-950 dark:bg-[#09090B] dark:text-zinc-50">
            {/* Navbar */}
            <header className="sticky top-0 z-40 border-b border-zinc-200/70 bg-[#FAFAFA]/80 backdrop-blur-lg dark:border-zinc-800/70 dark:bg-[#09090B]/80">
                <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
                    <Link to="/" className="flex items-center gap-2 font-bold tracking-tight">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
                            <Command className="h-3.5 w-3.5" />
                        </div>
                        <span className="font-display text-[15px]">QuizMaster</span>
                    </Link>

                    <nav className="hidden items-center gap-6 text-[13px] font-medium text-zinc-600 md:flex dark:text-zinc-400">
                        <a href="#features" className="transition hover:text-zinc-950 dark:hover:text-white">
                            Features
                        </a>
                        <a href="#workflow" className="transition hover:text-zinc-950 dark:hover:text-white">
                            Workflow
                        </a>
                        <a href="#roles" className="transition hover:text-zinc-950 dark:hover:text-white">
                            Roles
                        </a>
                        <a href="#faq" className="transition hover:text-zinc-950 dark:hover:text-white">
                            FAQ
                        </a>
                    </nav>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={toggleTheme}
                            aria-label="Toggle theme"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                        >
                            {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                        </button>
                        <div className="hidden items-center gap-2 sm:flex">
                            {isAuthenticated ? (
                                <Link to="/dashboard">
                                    <Button size="sm">
                                        Dashboard
                                        <ArrowRight className="h-3.5 w-3.5" />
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
                        <button
                            onClick={() => setMenuOpen(!menuOpen)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 md:hidden dark:border-zinc-800 dark:text-zinc-300"
                            aria-label="Toggle menu"
                        >
                            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                        </button>
                    </div>
                </div>

                {menuOpen && (
                    <div className="border-t border-zinc-200 bg-white px-4 py-4 md:hidden dark:border-zinc-800 dark:bg-[#0C0C0E]">
                        <div className="flex flex-col space-y-2.5 text-sm font-medium">
                            <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
                            <a href="#workflow" onClick={() => setMenuOpen(false)}>Workflow</a>
                            <a href="#roles" onClick={() => setMenuOpen(false)}>Roles</a>
                            <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
                            <div className="flex gap-2 pt-2">
                                <Link to="/login" className="flex-1"><Button variant="secondary" className="w-full" size="sm">Sign in</Button></Link>
                                <Link to="/register" className="flex-1"><Button className="w-full" size="sm">Get started</Button></Link>
                            </div>
                        </div>
                    </div>
                )}
            </header>

            {/* HERO */}
            <section className="relative overflow-hidden border-b border-zinc-200/70 dark:border-zinc-800/70">
                <div className="bg-subtle-grid pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_20%,#000_55%,transparent_100%)]" />
                <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:py-24">
                    <div className="text-center lg:col-span-6 lg:text-left">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            <span>v1.0 · Docker Compose Ready</span>
                        </div>

                        <h1 className="text-4xl font-extrabold leading-[1.06] tracking-[-0.035em] text-zinc-950 sm:text-5xl lg:text-[3.6rem] dark:text-white">
                            The assessment platform built for clarity.
                        </h1>

                        <p className="mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-zinc-600 sm:text-base lg:mx-0 dark:text-zinc-400">
                            Run timed online quizzes with server-side grading, fair randomization,
                            live autosave, and crisp analytics — designed for colleges and teams
                            that value precision.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                            <Link to={isAuthenticated ? "/dashboard" : "/register"}>
                                <Button size="lg" className="px-6">
                                    {isAuthenticated ? "Open Workspace" : "Start for free"}
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                            <Link to={isAuthenticated ? "/quizzes" : "/login"}>
                                <Button variant="secondary" size="lg" className="px-6">
                                    <Play className="h-3.5 w-3.5 fill-current" />
                                    {isAuthenticated ? "Browse Quizzes" : "Try live demo"}
                                </Button>
                            </Link>
                        </div>

                        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-zinc-500 lg:justify-start dark:text-zinc-400">
                            {["MCQ · True/False · Multi-Select", "Instant grading", "Dark & light mode"].map((t) => (
                                <span key={t} className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-zinc-900 dark:text-zinc-200" />
                                    {t}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-6">
                        <LiveExamPreview />
                    </div>
                </div>
            </section>

            {/* METRIC STRIP */}
            <section className="border-b border-zinc-200/70 bg-white dark:border-zinc-800/70 dark:bg-[#0C0C0E]">
                <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-zinc-100 md:grid-cols-4 dark:divide-zinc-800/80">
                    {[
                        { value: "3", label: "Question formats" },
                        { value: "100%", label: "Server-graded attempts" },
                        { value: "3", label: "Role-based portals" },
                        { value: "4", label: "Dockerized services" },
                    ].map((m) => (
                        <div key={m.label} className="px-6 py-8 text-center">
                            <p className="font-mono text-2xl font-bold tracking-tight text-zinc-950 tabular-nums sm:text-3xl dark:text-white">
                                {m.value}
                            </p>
                            <p className="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                                {m.label}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* BENTO FEATURES */}
            <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
                <div className="mb-12 max-w-xl">
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        Features
                    </p>
                    <h2 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
                        Engineered like a developer tool, tuned for exams.
                    </h2>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <div className="hairline-card rounded-2xl p-7 md:col-span-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
                            <Clock className="h-4 w-4" />
                        </div>
                        <h3 className="mt-4 text-lg font-bold text-zinc-950 dark:text-white">
                            Distraction-free live exam room
                        </h3>
                        <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                            Authoritative countdown synced with server expiry, instant autosave on
                            every selection, flagging, keyboard shortcuts, and automatic submission.
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/60">
                            {[
                                { n: 1, cls: "bg-emerald-500/12 text-emerald-700 border-emerald-500/25 dark:text-emerald-400" },
                                { n: 2, cls: "bg-emerald-500/12 text-emerald-700 border-emerald-500/25 dark:text-emerald-400" },
                                { n: 3, cls: "bg-amber-500/12 text-amber-700 border-amber-500/25 dark:text-amber-400" },
                                { n: 4, cls: "bg-zinc-950 text-white border-zinc-950 dark:bg-white dark:text-zinc-950" },
                                { n: 5, cls: "bg-white text-zinc-500 border-zinc-200 dark:bg-zinc-900 dark:border-zinc-700" },
                                { n: 6, cls: "bg-emerald-500/12 text-emerald-700 border-emerald-500/25 dark:text-emerald-400" },
                                { n: 7, cls: "bg-white text-zinc-500 border-zinc-200 dark:bg-zinc-900 dark:border-zinc-700" },
                            ].map((p) => (
                                <span
                                    key={p.n}
                                    className={cn(
                                        "flex h-8 w-8 items-center justify-center rounded-md border font-mono text-xs font-semibold",
                                        p.cls,
                                    )}
                                >
                                    {p.n}
                                </span>
                            ))}
                            <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                <CloudCheck className="h-3.5 w-3.5" /> Saved
                            </span>
                        </div>
                    </div>

                    <div className="hairline-card rounded-2xl p-7">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
                            <Shuffle className="h-4 w-4" />
                        </div>
                        <h3 className="mt-4 text-lg font-bold text-zinc-950 dark:text-white">
                            Per-attempt randomization
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                            Questions and options shuffle uniquely per attempt and persist across
                            reloads while answer keys remain strictly server-side.
                        </p>
                    </div>

                    <div className="hairline-card rounded-2xl p-7">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
                            <Eye className="h-4 w-4" />
                        </div>
                        <h3 className="mt-4 text-lg font-bold text-zinc-950 dark:text-white">
                            Integrity telemetry
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                            Real-time tab-switch detection alerts candidates immediately and records
                            counts inside instructor submission reports.
                        </p>
                    </div>

                    <div className="hairline-card rounded-2xl p-7 md:col-span-2">
                        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                            <div className="max-w-md">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
                                    <BarChart3 className="h-4 w-4" />
                                </div>
                                <h3 className="mt-4 text-lg font-bold text-zinc-950 dark:text-white">
                                    Actionable class analytics
                                </h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                                    Score distribution buckets, pass rates, leaderboards, and
                                    per-question accuracy — computed automatically on submission.
                                </p>
                            </div>

                            <div className="flex h-24 items-end gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-4 pb-3 pt-4 dark:border-zinc-800 dark:bg-zinc-900/60">
                                {[24, 42, 62, 74, 52].map((h, i) => (
                                    <div key={i} className="flex flex-col items-center gap-1">
                                        <div
                                            className={cn(
                                                "w-6 rounded-t-sm",
                                                i === 3
                                                    ? "bg-blue-600 dark:bg-blue-500"
                                                    : "bg-zinc-300 dark:bg-zinc-700",
                                            )}
                                            style={{ height: `${h}px` }}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* WORKFLOW */}
            <section
                id="workflow"
                className="border-y border-zinc-200/70 bg-white py-20 dark:border-zinc-800/70 dark:bg-[#0C0C0E]"
            >
                <div className="mx-auto max-w-6xl px-4 sm:px-6">
                    <div className="mb-12 max-w-xl">
                        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                            Workflow
                        </p>
                        <h2 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
                            Three steps from draft to insight.
                        </h2>
                    </div>

                    <div className="grid gap-6 md:grid-cols-3">
                        {[
                            {
                                step: "01",
                                icon: PenSquare,
                                title: "Author & publish",
                                desc: "Configure timers, passing marks, shuffling, and add MCQ, True/False, or Multi-Select questions in Quiz Studio.",
                            },
                            {
                                step: "02",
                                icon: BookOpen,
                                title: "Attempt securely",
                                desc: "Candidates take exams in a clean, focused room with autosave, flagging, and live countdown enforcement.",
                            },
                            {
                                step: "03",
                                icon: Trophy,
                                title: "Grade & review",
                                desc: "Instant server-side evaluation produces score rings, answer explanations, leaderboards, and analytics.",
                            },
                        ].map((s) => {
                            const Icon = s.icon;
                            return (
                                <div key={s.step} className="hairline-card rounded-2xl p-6">
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono text-xs font-semibold text-zinc-400">
                                            STEP {s.step}
                                        </span>
                                        <Icon className="h-4 w-4 text-zinc-500" />
                                    </div>
                                    <h3 className="mt-5 text-base font-bold text-zinc-950 dark:text-white">
                                        {s.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                                        {s.desc}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ROLES */}
            <section id="roles" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                            Roles
                        </p>
                        <h2 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
                            Designed for every seat in the room.
                        </h2>
                    </div>

                    <div className="inline-flex w-fit rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
                        {Object.entries(ROLE_DATA).map(([key, item]) => (
                            <button
                                key={key}
                                onClick={() => setActiveRole(key)}
                                className={cn(
                                    "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition",
                                    activeRole === key
                                        ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                                        : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white",
                                )}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="hairline-card grid gap-8 rounded-2xl p-7 md:grid-cols-12 md:p-9">
                    <div className="md:col-span-7">
                        <h3 className="text-2xl font-bold text-zinc-950 dark:text-white">
                            {role.heading}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                            {role.copy}
                        </p>
                        <ul className="mt-6 space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                            {role.points.map((pt) => (
                                <li key={pt} className="flex items-start gap-2.5">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                    <span>{pt}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="grid grid-cols-3 gap-3 self-center md:col-span-5">
                        {role.metrics.map((m) => (
                            <div
                                key={m.label}
                                className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-3 py-5 text-center dark:border-zinc-800 dark:bg-zinc-900/60"
                            >
                                <p className="font-mono text-xl font-bold text-zinc-950 tabular-nums dark:text-white">
                                    {m.value}
                                </p>
                                <p className="mt-1 text-[11px] font-medium text-zinc-500">
                                    {m.label}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* STACK STRIP */}
            <section className="border-y border-zinc-200/70 bg-white py-10 dark:border-zinc-800/70 dark:bg-[#0C0C0E]">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-4 px-4 text-xs font-medium text-zinc-500 sm:px-6 dark:text-zinc-400">
                    {[
                        { icon: Database, label: "MongoDB 7" },
                        { icon: Zap, label: "Redis 7" },
                        { icon: Mail, label: "Mailpit SMTP" },
                        { icon: HardDrive, label: "MinIO S3" },
                        { icon: Lock, label: "JWT + bcrypt" },
                        { icon: ShieldCheck, label: "RBAC Security" },
                    ].map((it) => {
                        const Icon = it.icon;
                        return (
                            <span key={it.label} className="inline-flex items-center gap-2">
                                <Icon className="h-3.5 w-3.5 text-zinc-400" />
                                {it.label}
                            </span>
                        );
                    })}
                </div>
            </section>

            {/* FAQ */}
            <section id="faq" className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
                <h2 className="mb-8 text-center text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
                    Frequently asked questions
                </h2>
                <div className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#111113]">
                    {FAQS.map((item, idx) => {
                        const open = openFaq === idx;
                        return (
                            <div key={item.q}>
                                <button
                                    type="button"
                                    onClick={() => setOpenFaq(open ? -1 : idx)}
                                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-zinc-950 dark:text-white"
                                >
                                    <span>{item.q}</span>
                                    <ChevronDown
                                        className={cn(
                                            "h-4 w-4 shrink-0 text-zinc-400 transition-transform",
                                            open && "rotate-180",
                                        )}
                                    />
                                </button>
                                {open && (
                                    <p className="px-5 pb-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                                        {item.a}
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
                <div className="relative overflow-hidden rounded-3xl border border-zinc-900 bg-zinc-950 px-6 py-16 text-center text-white dark:border-zinc-800 dark:bg-[#111113]">
                    <div className="bg-subtle-grid pointer-events-none absolute inset-0 opacity-20" />
                    <h2 className="relative z-10 text-3xl font-bold tracking-tight sm:text-4xl">
                        Ready to run your next assessment?
                    </h2>
                    <p className="relative z-10 mx-auto mt-3 max-w-md text-sm text-zinc-400">
                        Jump straight in with seeded Student, Instructor, or Admin demo accounts.
                    </p>
                    <div className="relative z-10 mt-7 flex flex-wrap items-center justify-center gap-3">
                        <Link to={isAuthenticated ? "/dashboard" : "/register"}>
                            <Button
                                size="lg"
                                className="bg-white text-zinc-950 hover:bg-zinc-200 dark:bg-white dark:text-zinc-950"
                            >
                                {isAuthenticated ? "Open Workspace" : "Get started free"}
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        </Link>
                        {!isAuthenticated && (
                            <Link to="/login">
                                <Button
                                    size="lg"
                                    className="border border-zinc-700 bg-transparent text-white hover:bg-zinc-800"
                                >
                                    Sign in to demo
                                    <ArrowUpRight className="h-4 w-4" />
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="border-t border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-[#09090B]">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-zinc-500 sm:flex-row sm:px-6 dark:text-zinc-400">
                    <div className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-white">
                        <Command className="h-3.5 w-3.5" />
                        <span>QuizMaster</span>
                        <span className="font-normal text-zinc-400">· MIT License</span>
                    </div>
                    <div className="flex items-center gap-5">
                        <a href="#features" className="hover:text-zinc-950 dark:hover:text-white">Features</a>
                        <a href="#workflow" className="hover:text-zinc-950 dark:hover:text-white">Workflow</a>
                        <Link to="/login" className="hover:text-zinc-950 dark:hover:text-white">Sign in</Link>
                        <Link to="/register" className="hover:text-zinc-950 dark:hover:text-white">Register</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
};
