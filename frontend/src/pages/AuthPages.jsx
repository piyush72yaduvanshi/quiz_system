import { useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import {
    GraduationCap,
    Eye,
    EyeOff,
    CheckCircle2,
    ShieldCheck,
    ArrowLeft,
    MailCheck,
} from "lucide-react";
import api, { getErrorMessage } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Button, Input } from "../components/ui";

const AuthShell = ({ title, subtitle, children }) => (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-2 dark:bg-slate-950">
        {/* Left brand panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-indigo-600 p-12 text-white lg:flex">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_55%)]" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-indigo-500/50 blur-3xl" />

            <Link to="/" className="relative z-10 flex items-center gap-2.5 text-xl font-bold">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
                    <GraduationCap className="h-6 w-6" />
                </div>
                <span>QuizMaster</span>
            </Link>

            <div className="relative z-10 max-w-md space-y-6">
                <h2 className="text-3xl font-bold leading-tight">
                    Smarter assessments, instant feedback, zero friction.
                </h2>
                <p className="text-indigo-100 leading-relaxed">
                    A unified workspace where instructors build fair timed exams and students
                    track mastery over time with detailed analytics.
                </p>
                <div className="space-y-3 pt-2 text-sm text-indigo-100">
                    {[
                        "Authoritative timers with automatic submission",
                        "Shuffled questions & options per attempt",
                        "Role-based access for Students, Mentors & Admins",
                    ].map((point) => (
                        <div key={point} className="flex items-center gap-2.5">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                            <span>{point}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="relative z-10 flex items-center gap-2 text-xs text-indigo-200">
                <ShieldCheck className="h-4 w-4" />
                <span>Secured with JWT authentication, bcrypt hashing & OTP verification</span>
            </div>
        </div>

        {/* Right form panel */}
        <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
            <div className="mx-auto w-full max-w-md">
                <Link
                    to="/"
                    className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 lg:hidden dark:text-slate-400"
                >
                    <GraduationCap className="h-5 w-5 text-indigo-600" />
                    <span className="font-bold text-slate-900 dark:text-white">QuizMaster</span>
                </Link>

                <div className="mb-7">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                            {subtitle}
                        </p>
                    )}
                </div>

                {children}
            </div>
        </div>
    </div>
);

export const LoginPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { setSession } = useAuth();
    const [form, setForm] = useState({ email: "", password: "" });
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);

    const rawFrom = location.state?.from?.pathname || "/dashboard";
    const from = rawFrom.startsWith("/attempts/") ? "/dashboard" : rawFrom;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post("/auth/login", form);
            if (data.data?.needsEmailVerification) {
                toast("Please verify your email with the OTP sent.");
                navigate("/verify-email", { state: { email: form.email } });
                return;
            }
            setSession(data.data.user, data.data.token);
            toast.success(`Welcome back, ${data.data.user.name.split(" ")[0]}!`);
            navigate(from, { replace: true });
        } catch (err) {
            toast.error(getErrorMessage(err, "Login failed"));
        } finally {
            setLoading(false);
        }
    };

    const fillDemo = (email) => {
        setForm({ email, password: "Password@123" });
    };

    return (
        <AuthShell
            title="Sign in to QuizMaster"
            subtitle="Enter your credentials to access your dashboard and quizzes."
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Email address"
                    type="email"
                    placeholder="you@college.edu"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                />

                <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            Password
                        </label>
                        <Link
                            to="/forgot-password"
                            className="text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                        >
                            Forgot password?
                        </Link>
                    </div>
                    <div className="relative">
                        <input
                            type={showPass ? "text" : "password"}
                            required
                            placeholder="Enter your password"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPass(!showPass)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                            {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </div>
                </div>

                <Button type="submit" loading={loading} className="w-full py-2.5">
                    Sign in
                </Button>
            </form>

            {/* Quick demo fill buttons */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Demo Quick Fill (after running seed)
                </p>
                <div className="grid grid-cols-3 gap-2">
                    <button
                        type="button"
                        onClick={() => fillDemo("student@quizsystem.edu")}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-indigo-500/10"
                    >
                        Student
                    </button>
                    <button
                        type="button"
                        onClick={() => fillDemo("mentor@quizsystem.edu")}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-indigo-500/10"
                    >
                        Instructor
                    </button>
                    <button
                        type="button"
                        onClick={() => fillDemo("admin@quizsystem.edu")}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-indigo-500/10"
                    >
                        Admin
                    </button>
                </div>
            </div>

            <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
                Don&apos;t have an account?{" "}
                <Link
                    to="/register"
                    className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                >
                    Create account
                </Link>
            </p>
        </AuthShell>
    );
};

export const RegisterPage = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        role: "user",
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password.length < 6) {
            toast.error("Password must be at least 6 characters");
            return;
        }
        setLoading(true);
        try {
            const { data } = await api.post("/auth/register", form);
            toast.success(data.message || "Account created! Please verify your email.");
            navigate("/verify-email", { state: { email: form.email } });
        } catch (err) {
            toast.error(getErrorMessage(err, "Registration failed"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthShell
            title="Create your account"
            subtitle="Join QuizMaster as a student or instructor."
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Full name"
                    type="text"
                    required
                    placeholder="e.g. Rohan Mehta"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                />

                <Input
                    label="Email address"
                    type="email"
                    required
                    placeholder="you@college.edu"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                />

                <Input
                    label="Password"
                    type="password"
                    required
                    minLength={6}
                    placeholder="At least 6 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                />

                <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                        Account role
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                        {[
                            { value: "user", label: "Student", desc: "Take quizzes & track scores" },
                            { value: "mentor", label: "Instructor", desc: "Create quizzes & view analytics" },
                        ].map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => setForm({ ...form, role: option.value })}
                                className={`rounded-xl border p-3 text-left transition ${
                                    form.role === option.value
                                        ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-500/15"
                                        : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50"
                                }`}
                            >
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                    {option.label}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    {option.desc}
                                </p>
                            </button>
                        ))}
                    </div>
                </div>

                <Button type="submit" loading={loading} className="w-full py-2.5">
                    Create account
                </Button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
                Already have an account?{" "}
                <Link
                    to="/login"
                    className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                >
                    Sign in
                </Link>
            </p>
        </AuthShell>
    );
};

export const VerifyEmailPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { setSession } = useAuth();
    const [email, setEmail] = useState(location.state?.email || "");
    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);

    const handleVerify = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post("/auth/verify-email", { email, otp: otp.trim() });
            setSession(data.data.user, data.data.token);
            toast.success("Email verified! Welcome to QuizMaster.");
            navigate("/dashboard", { replace: true });
        } catch (err) {
            toast.error(getErrorMessage(err, "OTP verification failed"));
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (!email) {
            toast.error("Please enter your email address first");
            return;
        }
        setResending(true);
        try {
            await api.post("/auth/resend-otp", { email });
            toast.success("A new OTP has been sent to your email.");
        } catch (err) {
            toast.error(getErrorMessage(err, "Failed to resend OTP"));
        } finally {
            setResending(false);
        }
    };

    return (
        <AuthShell
            title="Verify your email"
            subtitle="Enter the 6-digit verification code sent to your inbox."
        >
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3.5 text-sm text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
                <MailCheck className="h-5 w-5 shrink-0" />
                <span>In local development without SMTP, the OTP is printed in the backend console.</span>
            </div>

            <form onSubmit={handleVerify} className="space-y-4">
                <Input
                    label="Email address"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <Input
                    label="6-Digit OTP"
                    type="text"
                    required
                    maxLength={6}
                    placeholder="123456"
                    className="text-center text-lg font-semibold tracking-[0.4em]"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                />
                <Button type="submit" loading={loading} className="w-full py-2.5">
                    Verify & Continue
                </Button>
            </form>

            <div className="mt-5 flex items-center justify-between text-sm">
                <Link
                    to="/login"
                    className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:text-slate-400"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to login
                </Link>
                <button
                    type="button"
                    disabled={resending}
                    onClick={handleResend}
                    className="font-semibold text-indigo-600 hover:text-indigo-500 disabled:opacity-50 dark:text-indigo-400"
                >
                    {resending ? "Sending..." : "Resend OTP"}
                </button>
            </div>
        </AuthShell>
    );
};

export const ForgotPasswordPage = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post("/auth/forgot-password", { email });
            setSent(true);
            toast.success("Password reset instructions sent!");
        } catch (err) {
            toast.error(getErrorMessage(err, "Request failed"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthShell
            title="Reset your password"
            subtitle="We'll send a password reset link to your registered email."
        >
            {sent ? (
                <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                    <p className="font-semibold">Check your inbox</p>
                    <p>
                        If an account exists for <strong>{email}</strong>, a reset link has been sent
                        (valid for 10 minutes).
                    </p>
                    <Link to="/login" className="inline-block font-semibold underline">
                        Return to sign in
                    </Link>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Email address"
                        type="email"
                        required
                        placeholder="you@college.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <Button type="submit" loading={loading} className="w-full py-2.5">
                        Send reset link
                    </Button>
                    <Link
                        to="/login"
                        className="flex items-center justify-center gap-1.5 pt-2 text-sm text-slate-500 hover:text-indigo-600"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to sign in
                    </Link>
                </form>
            )}
        </AuthShell>
    );
};

export const ResetPasswordPage = () => {
    const { resetToken } = useParams();
    const navigate = useNavigate();
    const { setSession } = useAuth();
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirm) {
            toast.error("Passwords do not match");
            return;
        }
        setLoading(true);
        try {
            const { data } = await api.put(`/auth/reset-password/${resetToken}`, {
                password,
            });
            setSession(data.data.user, data.data.token);
            toast.success("Password updated successfully!");
            navigate("/dashboard", { replace: true });
        } catch (err) {
            toast.error(getErrorMessage(err, "Failed to reset password"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthShell
            title="Set a new password"
            subtitle="Choose a strong password of at least 6 characters."
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="New password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                <Input
                    label="Confirm new password"
                    type="password"
                    required
                    minLength={6}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                />
                <Button type="submit" loading={loading} className="w-full py-2.5">
                    Update password
                </Button>
            </form>
        </AuthShell>
    );
};
