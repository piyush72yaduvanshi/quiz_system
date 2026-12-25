import { useId } from "react";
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
            "bg-zinc-950 text-white hover:bg-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.08)] focus-visible:ring-zinc-950 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus-visible:ring-white",
        accent:
            "bg-blue-600 text-white hover:bg-blue-700 shadow-[0_1px_2px_rgba(37,99,235,0.25)] focus-visible:ring-blue-600 dark:bg-blue-500 dark:hover:bg-blue-400",
        secondary:
            "bg-white text-zinc-800 border border-zinc-200 hover:bg-zinc-50 hover:border-zinc-300 shadow-[0_1px_2px_rgba(0,0,0,0.02)] focus-visible:ring-zinc-400 dark:bg-zinc-900 dark:text-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800/80 dark:hover:border-zinc-700",
        ghost:
            "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100",
        danger:
            "bg-rose-600 text-white hover:bg-rose-700 shadow-[0_1px_2px_rgba(225,29,72,0.2)] focus-visible:ring-rose-500",
        success:
            "bg-emerald-600 text-white hover:bg-emerald-700 shadow-[0_1px_2px_rgba(5,150,105,0.2)] focus-visible:ring-emerald-500",
    };

    const sizes = {
        sm: "h-8 px-3 text-xs gap-1.5 rounded-lg",
        md: "h-9.5 px-4 text-sm gap-2 rounded-lg",
        lg: "h-11 px-5 text-sm gap-2 rounded-xl",
    };

    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={cn(
                "inline-flex items-center justify-center font-medium tracking-[-0.01em] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.985]",
                variants[variant],
                sizes[size],
                className,
            )}
            {...props}
        >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {children}
        </button>
    );
};

export const Card = ({ children, className = "", ...props }) => (
    <div
        className={cn(
            "hairline-card rounded-2xl transition-colors",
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
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-[0.01em]",
            className,
        )}
    >
        {children}
    </span>
);

export const Input = ({ label, error, id, name, className = "", ...props }) => {
    const generatedId = useId();
    const fieldId = id || name || generatedId;
    return (
        <div className="space-y-1.5">
            {label && (
                <label
                    htmlFor={fieldId}
                    className="block text-[13px] font-medium text-zinc-700 dark:text-zinc-300"
                >
                    {label}
                </label>
            )}
            <input
                id={fieldId}
                name={name || fieldId}
                className={cn(
                    "w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 placeholder-zinc-400 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-600/12 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-blue-500 dark:focus:ring-blue-500/20",
                    error && "border-rose-500 focus:border-rose-500 focus:ring-rose-500/15",
                    className,
                )}
                {...props}
            />
            {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
        </div>
    );
};

export const Spinner = ({ className = "h-5 w-5" }) => (
    <Loader2 className={cn("animate-spin text-zinc-900 dark:text-zinc-100", className)} />
);

export const EmptyState = ({ icon: Icon, title, description, action }) => (
    <div className="hairline-card flex flex-col items-center justify-center rounded-2xl border-dashed px-6 py-16 text-center">
        {Icon && (
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                <Icon className="h-5 w-5" />
            </div>
        )}
        <h3 className="text-base font-semibold text-zinc-950 dark:text-white">
            {title}
        </h3>
        {description && (
            <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
                {description}
            </p>
        )}
        {action && <div className="mt-5">{action}</div>}
    </div>
);

export const Modal = ({ open, onClose, title, children, maxWidth = "max-w-md" }) => {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div
                className="fixed inset-0 bg-zinc-950/50 backdrop-blur-[2px]"
                onClick={onClose}
            />
            <div
                className={cn(
                    "relative z-10 w-full rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl animate-fade-in dark:border-zinc-800 dark:bg-[#111113]",
                    maxWidth,
                )}
            >
                {title && (
                    <h3 className="mb-2 text-lg font-semibold text-zinc-950 dark:text-white">
                        {title}
                    </h3>
                )}
                {children}
            </div>
        </div>
    );
};
