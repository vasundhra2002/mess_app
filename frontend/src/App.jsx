import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import BookingManagement from "./pages/BookingManagement";
import LoginManagement from "./pages/LoginManagement";
import Layout from "./components/Layout";

const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <div>Loading...</div>;
    return user ? <Layout>{children}</Layout> : <Navigate to="/login" />;
};

function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Protected Routes */}
                    <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                    <Route path="/bookings" element={<PrivateRoute><BookingManagement /></PrivateRoute>} />
                    <Route path="/login-management" element={<PrivateRoute><LoginManagement /></PrivateRoute>} />
                </Routes>
                <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} theme="dark" />
            </Router>
        </AuthProvider>
    );
}

export default App;
