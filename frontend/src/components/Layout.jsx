import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    BookOpen,
    History,
    PenSquare,
    Users,
    UserCircle,
    LogOut,
    Sun,
    Moon,
    Menu,
    X,
    GraduationCap,
    Plus,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { cn, getInitials, roleBadgeStyles, roleLabels } from "../lib/utils";
import { Badge, Button } from "./ui";

export const AppLayout = () => {
    const { user, isMentorOrAdmin, isAdmin, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    const navItems = [
        { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/quizzes", label: "Browse Quizzes", icon: BookOpen },
        { to: "/history", label: "My Attempts", icon: History },
        ...(isMentorOrAdmin
            ? [{ to: "/studio", label: "Quiz Studio", icon: PenSquare }]
            : []),
        ...(isAdmin
            ? [{ to: "/admin/users", label: "Manage Users", icon: Users }]
            : []),
        { to: "/profile", label: "Profile & Security", icon: UserCircle },
    ];

    const renderNavContent = () => (
        <div className="flex h-full flex-col">
            <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-5 dark:border-slate-800">
                <Link
                    to="/dashboard"
                    className="flex items-center gap-2.5 font-bold tracking-tight text-slate-900 dark:text-white"
                    onClick={() => setSidebarOpen(false)}
                >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-500/30">
                        <GraduationCap className="h-5 w-5" />
                    </div>
                    <span className="text-lg">
                        Quiz<span className="text-indigo-600 dark:text-indigo-400">Master</span>
                    </span>
                </Link>
                <button
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
                    onClick={() => setSidebarOpen(false)}
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <nav className="flex-1 space-y-1 px-3 py-4">
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Workspace
                </p>
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            onClick={() => setSidebarOpen(false)}
                            className={({ isActive }) =>
                                cn(
                                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                                    isActive
                                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-slate-100",
                                )
                            }
                        >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span>{item.label}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <div className="border-t border-slate-200/80 p-3 dark:border-slate-800">
                <div className="mb-2 flex items-center gap-3 rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                        {getInitials(user?.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {user?.name}
                        </p>
                        <Badge className={cn("mt-0.5 text-[10px] py-0", roleBadgeStyles[user?.role])}>
                            {roleLabels[user?.role] || user?.role}
                        </Badge>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                    <LogOut className="h-4 w-4" />
                    <span>Sign out</span>
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
            {/* Desktop sidebar */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200/80 bg-white lg:block dark:border-slate-800 dark:bg-slate-900">
                {renderNavContent()}
            </aside>

            {/* Mobile drawer */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <div
                        className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl dark:bg-slate-900">
                        {renderNavContent()}
                    </aside>
                </div>
            )}

            {/* Main content */}
            <div className="flex flex-1 flex-col lg:pl-64">
                <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/80 px-4 backdrop-blur-md sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-900/80">
                    <div className="flex items-center gap-3">
                        <button
                            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <p className="hidden text-sm text-slate-500 sm:block dark:text-slate-400">
                            Welcome back,{" "}
                            <span className="font-semibold text-slate-900 dark:text-white">
                                {user?.name?.split(" ")[0]}
                            </span>
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                        {isMentorOrAdmin && (
                            <Link to="/studio/new">
                                <Button size="sm">
                                    <Plus className="h-4 w-4" />
                                    <span className="hidden sm:inline">Create Quiz</span>
                                </Button>
                            </Link>
                        )}
                        <button
                            onClick={toggleTheme}
                            aria-label="Toggle theme"
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                        >
                            {theme === "dark" ? (
                                <Sun className="h-4 w-4" />
                            ) : (
                                <Moon className="h-4 w-4" />
                            )}
                        </button>
                    </div>
                </header>

                <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
                    <div className="animate-fade-in">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};
