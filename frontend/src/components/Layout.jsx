import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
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
    Command,
    Plus,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { cn, getInitials, roleBadgeStyles, roleLabels } from "../lib/utils";
import { Badge, Button } from "./ui";

const ROUTE_TITLES = {
    "/dashboard": "Overview",
    "/quizzes": "Browse Quizzes",
    "/history": "My Attempts",
    "/studio": "Quiz Studio",
    "/studio/new": "New Quiz",
    "/admin/users": "Users & Roles",
    "/profile": "Profile & Security",
};

export const AppLayout = () => {
    const { user, isMentorOrAdmin, isAdmin, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate("/login", { replace: true });
    };

    const pageTitle =
        ROUTE_TITLES[location.pathname] ||
        (location.pathname.includes("/analytics")
            ? "Quiz Analytics"
            : location.pathname.includes("/edit")
              ? "Edit Quiz"
              : location.pathname.includes("/result")
                ? "Assessment Result"
                : location.pathname.startsWith("/quizzes/")
                  ? "Quiz Details"
                  : "Workspace");

    const mainNav = [
        { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
        { to: "/quizzes", label: "Browse Quizzes", icon: BookOpen },
        { to: "/history", label: "My Attempts", icon: History },
    ];

    const manageNav = [
        ...(isMentorOrAdmin
            ? [{ to: "/studio", label: "Quiz Studio", icon: PenSquare }]
            : []),
        ...(isAdmin
            ? [{ to: "/admin/users", label: "Users & Roles", icon: Users }]
            : []),
    ];

    const renderNavLink = (item) => {
        const Icon = item.icon;
        return (
            <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                    cn(
                        "group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-colors",
                        isActive
                            ? "bg-zinc-100 text-zinc-950 dark:bg-zinc-800/90 dark:text-white"
                            : "text-zinc-600 hover:bg-zinc-100/70 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-100",
                    )
                }
            >
                <Icon className="h-4 w-4 shrink-0 opacity-80" />
                <span>{item.label}</span>
            </NavLink>
        );
    };

    const renderSidebar = () => (
        <div className="flex h-full flex-col">
            {/* Brand */}
            <div className="flex h-14 items-center justify-between border-b border-zinc-200/80 px-4 dark:border-zinc-800/80">
                <Link
                    to="/dashboard"
                    className="flex items-center gap-2.5 font-semibold tracking-tight text-zinc-950 dark:text-white"
                    onClick={() => setSidebarOpen(false)}
                >
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
                        <Command className="h-3.5 w-3.5" />
                    </div>
                    <span className="font-display text-[15px] font-bold">QuizMaster</span>
                </Link>
                <button
                    className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 lg:hidden dark:hover:bg-zinc-800"
                    onClick={() => setSidebarOpen(false)}
                >
                    <X className="h-4 w-4" />
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
                <div>
                    <p className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                        Workspace
                    </p>
                    <div className="space-y-0.5">{mainNav.map(renderNavLink)}</div>
                </div>

                {manageNav.length > 0 && (
                    <div>
                        <p className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                            Manage
                        </p>
                        <div className="space-y-0.5">{manageNav.map(renderNavLink)}</div>
                    </div>
                )}

                <div>
                    <p className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                        Account
                    </p>
                    <div className="space-y-0.5">
                        {renderNavLink({
                            to: "/profile",
                            label: "Settings",
                            icon: UserCircle,
                        })}
                    </div>
                </div>
            </nav>

            {/* User card */}
            <div className="border-t border-zinc-200/80 p-3 dark:border-zinc-800/80">
                <div className="flex items-center gap-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-2.5 dark:border-zinc-800 dark:bg-zinc-900/70">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-[11px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950">
                        {getInitials(user?.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-zinc-950 dark:text-white">
                            {user?.name}
                        </p>
                        <Badge className={cn("mt-0.5 px-1.5 py-0 text-[10px]", roleBadgeStyles[user?.role])}>
                            {roleLabels[user?.role] || user?.role}
                        </Badge>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="mt-2 flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-zinc-600 transition hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign out</span>
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-[#FAFAFA] dark:bg-[#09090B]">
            {/* Desktop sidebar */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-zinc-200/80 bg-white lg:block dark:border-zinc-800/80 dark:bg-[#0C0C0E]">
                {renderSidebar()}
            </aside>

            {/* Mobile drawer */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <div
                        className="fixed inset-0 bg-zinc-950/50 backdrop-blur-[2px]"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <aside className="fixed inset-y-0 left-0 z-50 w-60 border-r border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-[#0C0C0E]">
                        {renderSidebar()}
                    </aside>
                </div>
            )}

            {/* Main area */}
            <div className="flex flex-1 flex-col lg:pl-60">
                <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-zinc-200/80 bg-white/80 px-4 backdrop-blur-md sm:px-6 lg:px-8 dark:border-zinc-800/80 dark:bg-[#09090B]/80">
                    <div className="flex items-center gap-3">
                        <button
                            className="rounded-lg p-1.5 text-zinc-600 hover:bg-zinc-100 lg:hidden dark:text-zinc-300 dark:hover:bg-zinc-800"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open menu"
                        >
                            <Menu className="h-4 w-4" />
                        </button>
                        <div className="flex items-center gap-2 text-sm">
                            <span className="hidden text-zinc-400 sm:inline dark:text-zinc-500">
                                QuizMaster
                            </span>
                            <span className="hidden text-zinc-300 sm:inline dark:text-zinc-700">
                                /
                            </span>
                            <span className="font-semibold text-zinc-950 dark:text-white">
                                {pageTitle}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {isMentorOrAdmin && (
                            <Link to="/studio/new">
                                <Button size="sm">
                                    <Plus className="h-3.5 w-3.5" />
                                    <span className="hidden sm:inline">New Quiz</span>
                                </Button>
                            </Link>
                        )}
                        <button
                            onClick={toggleTheme}
                            aria-label="Toggle theme"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                        >
                            {theme === "dark" ? (
                                <Sun className="h-3.5 w-3.5" />
                            ) : (
                                <Moon className="h-3.5 w-3.5" />
                            )}
                        </button>
                    </div>
                </header>

                <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-7 sm:px-6 lg:px-8">
                    <div className="animate-fade-in">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};
