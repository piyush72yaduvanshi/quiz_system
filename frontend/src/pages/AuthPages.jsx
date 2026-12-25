import { useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import {
    Command,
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
    <div className="grid min-h-screen bg-[#FAFAFA] lg:grid-cols-2 dark:bg-[#09090B]">
        {/* Architectural Obsidian Left Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden border-r border-zinc-800 bg-zinc-950 p-12 text-white lg:flex">
            <div className="bg-subtle-grid pointer-events-none absolute inset-0 opacity-25" />

            <Link to="/" className="relative z-10 flex items-center gap-2.5 text-base font-bold tracking-tight">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-zinc-950">
                    <Command className="h-4 w-4" />
                </div>
                <span className="font-display">QuizMaster</span>
            </Link>

            <div className="relative z-10 max-w-md space-y-6">
                <h2 className="text-3xl font-bold leading-tight tracking-tight">
                    Precision assessments for modern classrooms.
                </h2>
                <p className="text-sm leading-relaxed text-zinc-400">
                    Create fair timed exams, grade automatically on the server, and turn every
                    submission into actionable insight.
                </p>
                <div className="space-y-3 pt-2 text-sm text-zinc-300">
                    {[
                        "Authoritative timers with automatic submission",
                        "Per-attempt shuffled questions & options",
                        "JWT auth, bcrypt hashing & Mailpit OTP verification",
                    ].map((point) => (
                        <div key={point} className="flex items-center gap-2.5">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                            <span>{point}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="relative z-10 flex items-center gap-2 text-xs text-zinc-500">
                <ShieldCheck className="h-4 w-4" />
                <span>Role-based access control · Student, Instructor &amp; Admin</span>
            </div>
        </div>

        {/* Form Panel */}
        <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
            <div className="mx-auto w-full max-w-[400px]">
                <Link
                    to="/"
                    className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-zinc-950 lg:hidden dark:text-white"
                >
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
                        <Command className="h-3.5 w-3.5" />
                    </div>
                    <span className="font-display">QuizMaster</span>
                </Link>

                <div className="mb-7">
                    <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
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
            toast.success(`Signed in as ${data.data.user.name}`);
            navigate(from, { replace: true });
        } catch (err) {
            toast.error(getErrorMessage(err, "Login failed"));
        } finally {
            setLoading(false);
        }
    };

    const fillDemo = (email) => setForm({ email, password: "Password@123" });

    return (
        <AuthShell
            title="Welcome back"
            subtitle="Sign in to access your QuizMaster workspace."
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    id="login-email"
                    name="email"
                    label="Email address"
                    type="email"
                    autoComplete="email"
                    placeholder="you@college.edu"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                />

                <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                        <label
                            htmlFor="login-password"
                            className="text-[13px] font-medium text-zinc-700 dark:text-zinc-300"
                        >
                            Password
                        </label>
                        <Link
                            to="/forgot-password"
                            className="text-xs font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
                        >
                            Forgot password?
                        </Link>
                    </div>
                    <div className="relative">
                        <input
                            id="login-password"
                            name="password"
                            type={showPass ? "text" : "password"}
                            autoComplete="current-password"
                            required
                            placeholder="Enter your password"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 pr-10 text-sm text-zinc-950 placeholder-zinc-400 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/12 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                        />
                        <button
                            type="button"
                            aria-label={showPass ? "Hide password" : "Show password"}
                            onClick={() => setShowPass(!showPass)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                        >
                            {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </div>
                </div>

                <Button type="submit" loading={loading} className="w-full">
                    Sign in
                </Button>
            </form>

            <div className="hairline-card mt-6 rounded-xl p-3.5">
                <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    Demo Quick Fill
                </p>
                <div className="grid grid-cols-3 gap-2">
                    {[
                        { label: "Student", email: "student@quizsystem.edu" },
                        { label: "Instructor", email: "mentor@quizsystem.edu" },
                        { label: "Admin", email: "admin@quizsystem.edu" },
                    ].map((d) => (
                        <button
                            key={d.label}
                            type="button"
                            onClick={() => fillDemo(d.email)}
                            className="rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-zinc-400 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600"
                        >
                            {d.label}
                        </button>
                    ))}
                </div>
            </div>

            <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
                New to QuizMaster?{" "}
                <Link
                    to="/register"
                    className="font-semibold text-zinc-950 underline decoration-zinc-300 underline-offset-4 hover:decoration-zinc-950 dark:text-white dark:decoration-zinc-700 dark:hover:decoration-white"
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
                    id="register-name"
                    name="name"
                    label="Full name"
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="e.g. Rohan Mehta"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <Input
                    id="register-email"
                    name="email"
                    label="Email address"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@college.edu"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                <Input
                    id="register-password"
                    name="password"
                    label="Password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    placeholder="At least 6 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                />

                <div className="space-y-1.5">
                    <span className="block text-[13px] font-medium text-zinc-700 dark:text-zinc-300">
                        Account role
                    </span>
                    <div className="grid grid-cols-2 gap-2.5">
                        {[
                            { value: "user", label: "Student", desc: "Take quizzes" },
                            { value: "mentor", label: "Instructor", desc: "Author & analyze" },
                        ].map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => setForm({ ...form, role: option.value })}
                                className={`rounded-lg border p-3 text-left transition ${
                                    form.role === option.value
                                        ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                                        : "border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                                }`}
                            >
                                <p className="text-sm font-semibold">{option.label}</p>
                                <p className="mt-0.5 text-xs opacity-70">{option.desc}</p>
                            </button>
                        ))}
                    </div>
                </div>

                <Button type="submit" loading={loading} className="w-full">
                    Create account
                </Button>
            </form>

            <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
                Already have an account?{" "}
                <Link
                    to="/login"
                    className="font-semibold text-zinc-950 underline decoration-zinc-300 underline-offset-4 dark:text-white dark:decoration-zinc-700"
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
            toast.success("Email verified!");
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
            toast.success("A new OTP has been sent.");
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
            <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-blue-500/20 bg-blue-500/8 p-3 text-xs text-blue-800 dark:text-blue-300">
                <MailCheck className="h-4 w-4 shrink-0" />
                <span>In local Docker dev, check your Mailpit inbox at localhost:8025.</span>
            </div>

            <form onSubmit={handleVerify} className="space-y-4">
                <Input
                    id="verify-email"
                    name="email"
                    label="Email address"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <Input
                    id="verify-otp"
                    name="otp"
                    label="6-Digit OTP"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    required
                    maxLength={6}
                    placeholder="000000"
                    className="text-center font-mono text-lg font-bold tracking-[0.4em]"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                />
                <Button type="submit" loading={loading} className="w-full">
                    Verify &amp; Continue
                </Button>
            </form>

            <div className="mt-5 flex items-center justify-between text-sm">
                <Link
                    to="/login"
                    className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-950 dark:text-zinc-400"
                >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back
                </Link>
                <button
                    type="button"
                    disabled={resending}
                    onClick={handleResend}
                    className="font-semibold text-blue-600 hover:text-blue-500 disabled:opacity-50 dark:text-blue-400"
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
            toast.success("Password reset email sent!");
        } catch (err) {
            toast.error(getErrorMessage(err, "Request failed"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthShell
            title="Reset password"
            subtitle="We'll email you a secure link valid for 10 minutes."
        >
            {sent ? (
                <div className="space-y-3 rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-4 text-sm text-emerald-800 dark:text-emerald-300">
                    <p className="font-semibold">Check your inbox</p>
                    <p>Reset instructions have been sent to <strong>{email}</strong>.</p>
                    <Link to="/login" className="inline-block font-semibold underline">
                        Return to sign in
                    </Link>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        id="forgot-email"
                        name="email"
                        label="Email address"
                        type="email"
                        autoComplete="email"
                        required
                        placeholder="you@college.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <Button type="submit" loading={loading} className="w-full">
                        Send reset link
                    </Button>
                    <Link
                        to="/login"
                        className="flex items-center justify-center gap-1 pt-2 text-sm text-zinc-500 hover:text-zinc-950"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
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
            toast.success("Password updated!");
            navigate("/dashboard", { replace: true });
        } catch (err) {
            toast.error(getErrorMessage(err, "Failed to reset password"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthShell
            title="Set new password"
            subtitle="Choose a strong password of at least 6 characters."
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    id="reset-password"
                    name="password"
                    label="New password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                <Input
                    id="reset-confirm"
                    name="confirmPassword"
                    label="Confirm new password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                />
                <Button type="submit" loading={loading} className="w-full">
                    Update password
                </Button>
            </form>
        </AuthShell>
    );
};
