import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadUser = async () => {
            const token = localStorage.getItem("token");
            if (token) {
                try {
                    // Start by checking validity decode to save an API call if obviously bad? 
                    // Actually, let's just call API. If 401, we logout.
                    const response = await api.get("/auth/me");
                    setUser(response.data);
                } catch (error) {
                    console.error("Failed to fetch user", error);
                    localStorage.removeItem("token");
                    setUser(null);
                }
            }
            setLoading(false);
        };
        loadUser();
    }, []);

    const login = async (email, password) => {
        try {
            const formData = new FormData();
            formData.append("username", email);
            formData.append("password", password);

            const response = await api.post("/auth/login", formData);
            const { access_token } = response.data;

            localStorage.setItem("token", access_token);

            // Fetch user details immediately
            const userResponse = await api.get("/auth/me");
            setUser(userResponse.data);

            toast.success("Login successful!");
            return true;
        } catch (error) {
            toast.error(error.response?.data?.detail || "Login failed");
            return false;
        }
    };

    const register = async (userData) => {
        try {
            await api.post("/auth/register", userData);
            toast.success("Registration successful! Please login.");
            return true;
        } catch (error) {
            const detail = error.response?.data?.detail;
            let errorMessage = "Registration failed";
            if (Array.isArray(detail)) {
                // Pydantic validation error
                errorMessage = detail.map(err => `${err.loc.join('.')}: ${err.msg}`).join(', ');
            } else if (typeof detail === 'string') {
                errorMessage = detail;
            }
            toast.error(errorMessage);
            console.error("Registration Error:", error.response?.data);
            return false;
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
        toast.info("Logged out");
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, register, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
