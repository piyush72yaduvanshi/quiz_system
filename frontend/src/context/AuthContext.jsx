import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../lib/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchMe = useCallback(async () => {
        const token = localStorage.getItem("qm_token");
        if (!token) {
            setUser(null);
            setLoading(false);
            return;
        }
        try {
            const { data } = await api.get("/auth/me");
            setUser(data.data.user);
        } catch {
            localStorage.removeItem("qm_token");
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchMe();
    }, [fetchMe]);

    const setSession = (userData, token) => {
        if (token) {
            localStorage.setItem("qm_token", token);
        }
        setUser(userData);
    };

    const logout = async () => {
        try {
            await api.post("/auth/logout");
        } catch {
            // ignore logout errors
        } finally {
            localStorage.removeItem("qm_token");
            setUser(null);
        }
    };

    const updateUser = (updated) => {
        setUser((prev) => ({ ...prev, ...updated }));
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isAuthenticated: Boolean(user),
                isMentorOrAdmin:
                    user?.role === "mentor" || user?.role === "admin",
                isAdmin: user?.role === "admin",
                setSession,
                logout,
                updateUser,
                refreshUser: fetchMe,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
};
