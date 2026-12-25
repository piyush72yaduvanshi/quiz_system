import { useState } from "react";
import toast from "react-hot-toast";
import { ShieldCheck, UserCircle } from "lucide-react";
import api, { getErrorMessage } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Badge, Button, Card, Input } from "../components/ui";
import { getInitials, roleBadgeStyles, roleLabels } from "../lib/utils";

export const ProfilePage = () => {
    const { user, updateUser, setSession } = useAuth();
    const [name, setName] = useState(user?.name || "");
    const [savingProfile, setSavingProfile] = useState(false);

    const [passwords, setPasswords] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [savingPass, setSavingPass] = useState(false);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;
        setSavingProfile(true);
        try {
            const { data } = await api.put("/auth/update-profile", { name: name.trim() });
            updateUser(data.data.user);
            toast.success("Profile updated!");
        } catch (err) {
            toast.error(getErrorMessage(err, "Failed to update profile"));
        } finally {
            setSavingProfile(false);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (passwords.newPassword !== passwords.confirmPassword) {
            toast.error("New passwords do not match");
            return;
        }
        setSavingPass(true);
        try {
            const { data } = await api.put("/auth/change-password", {
                currentPassword: passwords.currentPassword,
                newPassword: passwords.newPassword,
            });
            setSession(data.data.user, data.data.token);
            setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
            toast.success("Password changed successfully!");
        } catch (err) {
            toast.error(getErrorMessage(err, "Password change failed"));
        } finally {
            setSavingPass(false);
        }
    };

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Profile &amp; Security
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Manage your personal details and account password.
                </p>
            </div>

            <Card className="p-6">
                <div className="mb-6 flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-bold text-white shadow-sm">
                        {getInitials(user?.name)}
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                            {user?.name}
                        </h2>
                        <p className="text-sm text-slate-500">{user?.email}</p>
                        <div className="mt-1 flex items-center gap-2">
                            <Badge className={roleBadgeStyles[user?.role]}>
                                {roleLabels[user?.role]}
                            </Badge>
                            {user?.isEmailVerified && (
                                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300">
                                    Verified Email
                                </Badge>
                            )}
                        </div>
                    </div>
                </div>

                <form onSubmit={handleUpdateProfile} className="space-y-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                        <UserCircle className="h-4 w-4 text-indigo-600" />
                        Personal Details
                    </div>
                    <Input
                        label="Full name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                    <Button type="submit" loading={savingProfile}>
                        Save Changes
                    </Button>
                </form>
            </Card>

            <Card className="p-6">
                <form onSubmit={handleChangePassword} className="space-y-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                        <ShieldCheck className="h-4 w-4 text-indigo-600" />
                        Change Password
                    </div>
                    <Input
                        label="Current password"
                        type="password"
                        required
                        value={passwords.currentPassword}
                        onChange={(e) =>
                            setPasswords({ ...passwords, currentPassword: e.target.value })
                        }
                    />
                    <Input
                        label="New password"
                        type="password"
                        required
                        minLength={6}
                        value={passwords.newPassword}
                        onChange={(e) =>
                            setPasswords({ ...passwords, newPassword: e.target.value })
                        }
                    />
                    <Input
                        label="Confirm new password"
                        type="password"
                        required
                        minLength={6}
                        value={passwords.confirmPassword}
                        onChange={(e) =>
                            setPasswords({ ...passwords, confirmPassword: e.target.value })
                        }
                    />
                    <Button type="submit" loading={savingPass}>
                        Update Password
                    </Button>
                </form>
            </Card>
        </div>
    );
};
