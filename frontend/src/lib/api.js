import axios from "axios";

const API_BASE_URL =
    import.meta.env.VITE_API_URL || "/api/v1";

const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("qm_token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (
            error.response?.status === 401 &&
            !error.config?.url?.includes("/auth/login") &&
            !error.config?.url?.includes("/auth/me")
        ) {
            localStorage.removeItem("qm_token");
        }
        return Promise.reject(error);
    },
);

export const getErrorMessage = (error, fallback = "Something went wrong") => {
    return (
        error?.response?.data?.message ||
        error?.message ||
        fallback
    );
};

export default api;
