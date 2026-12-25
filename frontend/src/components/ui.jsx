import { Loader2 } from "lucide-react";
import { cn } from "../lib/utils";

export const Button = ({
    children,
    variant = "primary",
    size = "md",
    loading = false,
    disabled = false,
    className = "",
    type = "button",
    ...props
}) => {
    const variants = {
        primary:
            "bg-indigo-600 text-white hover:bg-indigo-700 focus-visible:ring-indigo-500 shadow-sm shadow-indigo-500/20 dark:bg-indigo-500 dark:hover:bg-indigo-400",
        secondary:
            "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 focus-visible:ring-slate-400 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-800",
        ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white",
        danger: "bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-500 shadow-sm",
        success:
            "bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:ring-emerald-500 shadow-sm",
    };

    const sizes = {
        sm: "px-3 py-1.5 text-xs gap-1.5 rounded-lg",
        md: "px-4 py-2 text-sm gap-2 rounded-xl",
        lg: "px-5 py-2.5 text-sm gap-2 rounded-xl",
    };

    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={cn(
                "inline-flex items-center justify-center font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99]",
                variants[variant],
                sizes[size],
                className,
            )}
            {...props}
        >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {children}
        </button>
    );
};

export const Card = ({ children, className = "", ...props }) => (
    <div
        className={cn(
            "rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900",
            className,
        )}
        {...props}
    >
        {children}
    </div>
);

export const Badge = ({ children, className = "" }) => (
    <span
        className={cn(
            "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
            className,
        )}
    >
        {children}
    </span>
);

export const Input = ({ label, error, className = "", ...props }) => (
    <div className="space-y-1.5">
        {label && (
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                {label}
            </label>
        )}
        <input
            className={cn(
                "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400",
                error && "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20",
                className,
            )}
            {...props}
        />
        {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
);

export const Spinner = ({ className = "h-6 w-6" }) => (
    <Loader2 className={cn("animate-spin text-indigo-600 dark:text-indigo-400", className)} />
);

export const EmptyState = ({ icon: Icon, title, description, action }) => (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/50 px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900/50">
        {Icon && (
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                <Icon className="h-6 w-6" />
            </div>
        )}
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {title}
        </h3>
        {description && (
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                {description}
            </p>
        )}
        {action && <div className="mt-5">{action}</div>}
    </div>
);

export const Modal = ({ open, onClose, title, children, maxWidth = "max-w-md" }) => {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
                onClick={onClose}
            />
            <div
                className={cn(
                    "relative z-10 w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl animate-fade-in dark:border-slate-800 dark:bg-slate-900",
                    maxWidth,
                )}
            >
                {title && (
                    <h3 className="mb-3 text-lg font-semibold text-slate-900 dark:text-white">
                        {title}
                    </h3>
                )}
                {children}
            </div>
        </div>
    );
};
