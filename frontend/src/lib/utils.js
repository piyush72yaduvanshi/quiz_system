export const formatDuration = (totalSeconds = 0) => {
    const secs = Math.max(0, Math.floor(totalSeconds));
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const remSecs = secs % 60;

    if (hrs > 0) {
        return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(remSecs).padStart(2, "0")}`;
    }
    return `${String(mins).padStart(2, "0")}:${String(remSecs).padStart(2, "0")}`;
};

export const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

export const formatDateTime = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

export const difficultyStyles = {
    easy: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-400",
    medium: "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-400",
    hard: "bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-400",
};

export const roleLabels = {
    admin: "Admin",
    mentor: "Instructor",
    user: "Student",
};

export const roleBadgeStyles = {
    admin: "bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100",
    mentor: "bg-blue-500/10 text-blue-700 border-blue-500/20 dark:text-blue-400",
    user: "bg-zinc-500/10 text-zinc-700 border-zinc-500/20 dark:text-zinc-300",
};

export const getInitials = (name = "") => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "U";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const cn = (...classes) => classes.filter(Boolean).join(" ");
