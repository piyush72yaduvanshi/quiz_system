import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AppLayout } from "./components/Layout";

import { LandingPage } from "./pages/LandingPage";
import {
    LoginPage,
    RegisterPage,
    VerifyEmailPage,
    ForgotPasswordPage,
    ResetPasswordPage,
} from "./pages/AuthPages";
import { DashboardPage } from "./pages/DashboardPage";
import { QuizzesPage } from "./pages/QuizzesPage";
import { QuizDetailPage } from "./pages/QuizDetailPage";
import { TakeQuizPage } from "./pages/TakeQuizPage";
import { ResultPage } from "./pages/ResultPage";
import { HistoryPage } from "./pages/HistoryPage";
import { StudioPage } from "./pages/StudioPage";
import { QuizBuilderPage } from "./pages/QuizBuilderPage";
import { QuizAnalyticsPage } from "./pages/QuizAnalyticsPage";
import { AdminUsersPage } from "./pages/AdminUsersPage";
import { ProfilePage } from "./pages/ProfilePage";

function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <BrowserRouter>
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            duration: 3500,
                            style: {
                                borderRadius: "12px",
                                fontSize: "13px",
                                fontWeight: 500,
                            },
                        }}
                    />

                    <Routes>
                        {/* Public routes */}
                        <Route path="/" element={<LandingPage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        <Route path="/verify-email" element={<VerifyEmailPage />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                        <Route
                            path="/reset-password/:resetToken"
                            element={<ResetPasswordPage />}
                        />

                        {/* Distraction-free live exam room */}
                        <Route
                            path="/attempts/:attemptId/take"
                            element={
                                <ProtectedRoute>
                                    <TakeQuizPage />
                                </ProtectedRoute>
                            }
                        />

                        {/* Authenticated App Shell */}
                        <Route
                            element={
                                <ProtectedRoute>
                                    <AppLayout />
                                </ProtectedRoute>
                            }
                        >
                            <Route path="/dashboard" element={<DashboardPage />} />
                            <Route path="/quizzes" element={<QuizzesPage />} />
                            <Route path="/quizzes/:id" element={<QuizDetailPage />} />
                            <Route path="/history" element={<HistoryPage />} />
                            <Route path="/attempts/:attemptId/result" element={<ResultPage />} />
                            <Route path="/profile" element={<ProfilePage />} />

                            {/* Instructor & Admin Studio */}
                            <Route
                                path="/studio"
                                element={
                                    <ProtectedRoute roles={["mentor", "admin"]}>
                                        <StudioPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/studio/new"
                                element={
                                    <ProtectedRoute roles={["mentor", "admin"]}>
                                        <QuizBuilderPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/studio/:id/edit"
                                element={
                                    <ProtectedRoute roles={["mentor", "admin"]}>
                                        <QuizBuilderPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/studio/:id/analytics"
                                element={
                                    <ProtectedRoute roles={["mentor", "admin"]}>
                                        <QuizAnalyticsPage />
                                    </ProtectedRoute>
                                }
                            />

                            {/* Admin only */}
                            <Route
                                path="/admin/users"
                                element={
                                    <ProtectedRoute roles={["admin"]}>
                                        <AdminUsersPage />
                                    </ProtectedRoute>
                                }
                            />
                        </Route>

                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </BrowserRouter>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;
