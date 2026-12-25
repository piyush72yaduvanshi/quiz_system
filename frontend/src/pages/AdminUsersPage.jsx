import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Search, UserCheck, UserX } from "lucide-react";
import api, { getErrorMessage } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Badge, Button, Card, Spinner } from "../components/ui";
import { cn, formatDate, roleBadgeStyles, roleLabels } from "../lib/utils";

export const AdminUsersPage = () => {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [loading, setLoading] = useState(true);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const params = {};
            if (search.trim()) params.search = search.trim();
            if (roleFilter !== "all") params.role = roleFilter;
            const { data } = await api.get("/admin/users", { params });
            setUsers(data.data.users || []);
        } catch (err) {
            toast.error(getErrorMessage(err, "Failed to load users"));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(loadUsers, 200);
        return () => clearTimeout(timer);
    }, [search, roleFilter]);

    const handleRoleChange = async (userId, newRole) => {
        try {
            await api.patch(`/admin/users/${userId}/role`, { role: newRole });
            toast.success("Role updated");
            setUsers((prev) =>
                prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u)),
            );
        } catch (err) {
            toast.error(getErrorMessage(err, "Could not update role"));
        }
    };

    const handleToggleStatus = async (u) => {
        try {
            await api.patch(`/admin/users/${u._id}/status`, { isActive: !u.isActive });
            toast.success(u.isActive ? "User deactivated" : "User activated");
            setUsers((prev) =>
                prev.map((item) =>
                    item._id === u._id ? { ...item, isActive: !u.isActive } : item,
                ),
            );
        } catch (err) {
            toast.error(getErrorMessage(err, "Could not update status"));
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Manage Users
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Assign roles and control account access across the platform.
                </p>
            </div>

            <Card className="p-4 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/60"
                    />
                </div>
                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                    <option value="all">All roles</option>
                    <option value="user">Students</option>
                    <option value="mentor">Instructors</option>
                    <option value="admin">Administrators</option>
                </select>
            </Card>

            {loading ? (
                <div className="flex h-48 items-center justify-center">
                    <Spinner className="h-8 w-8" />
                </div>
            ) : (
                <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                                <tr>
                                    <th className="px-5 py-3.5">User</th>
                                    <th className="px-5 py-3.5">Role</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5">Joined</th>
                                    <th className="px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {users.map((u) => {
                                    const isSelf = u._id === currentUser?._id;
                                    return (
                                        <tr key={u._id}>
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-slate-900 dark:text-white">
                                                    {u.name} {isSelf && "(You)"}
                                                </p>
                                                <p className="text-xs text-slate-500">{u.email}</p>
                                            </td>
                                            <td className="px-5 py-4">
                                                <select
                                                    disabled={isSelf}
                                                    value={u.role}
                                                    onChange={(e) =>
                                                        handleRoleChange(u._id, e.target.value)
                                                    }
                                                    className={cn(
                                                        "rounded-lg border px-2.5 py-1 text-xs font-medium",
                                                        roleBadgeStyles[u.role],
                                                    )}
                                                >
                                                    <option value="user">{roleLabels.user}</option>
                                                    <option value="mentor">{roleLabels.mentor}</option>
                                                    <option value="admin">{roleLabels.admin}</option>
                                                </select>
                                            </td>
                                            <td className="px-5 py-4">
                                                <Badge
                                                    className={
                                                        u.isActive
                                                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                            : "bg-rose-50 text-rose-700 border-rose-200"
                                                    }
                                                >
                                                    {u.isActive ? "Active" : "Deactivated"}
                                                </Badge>
                                            </td>
                                            <td className="px-5 py-4 text-xs text-slate-500">
                                                {formatDate(u.createdAt)}
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                {!isSelf && (
                                                    <Button
                                                        size="sm"
                                                        variant="secondary"
                                                        onClick={() => handleToggleStatus(u)}
                                                    >
                                                        {u.isActive ? (
                                                            <>
                                                                <UserX className="h-3.5 w-3.5" /> Deactivate
                                                            </>
                                                        ) : (
                                                            <>
                                                                <UserCheck className="h-3.5 w-3.5" /> Activate
                                                            </>
                                                        )}
                                                    </Button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}
        </div>
    );
};
