import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";
import { Lock, Mail, User, Briefcase } from "lucide-react";

export default function Register() {
    const [formData, setFormData] = useState({
        email: "",
        password: "",
        full_name: "",
        role: "USER",
        age: "",
    });
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const success = await register(formData);
        if (success) {
            navigate("/login");
        }
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-secondary/20 rounded-full blur-[100px] pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="max-w-md w-full glass-panel rounded-2xl p-8 relative z-10"
            >
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-r from-secondary to-accent mb-2">Create Account</h2>
                    <p className="text-text-secondary">Join the Officers' Mess System</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Full Name</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <User className="h-5 w-5 text-text-secondary group-focus-within:text-secondary transition-colors" />
                            </div>
                            <input
                                name="full_name"
                                type="text"
                                required
                                value={formData.full_name}
                                onChange={handleChange}
                                className="block w-full pl-10 pr-3 py-2 bg-background/50 border border-white/10 rounded-lg focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary text-text-primary placeholder:text-gray-600 transition-all"
                                placeholder="Rank & Name"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Email Address</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail className="h-5 w-5 text-text-secondary group-focus-within:text-secondary transition-colors" />
                            </div>
                            <input
                                name="email"
                                type="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                className="block w-full pl-10 pr-3 py-2 bg-background/50 border border-white/10 rounded-lg focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary text-text-primary placeholder:text-gray-600 transition-all"
                                placeholder="official@email.com"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">Age</label>
                            <input
                                name="age"
                                type="text"
                                value={formData.age}
                                onChange={handleChange}
                                className="block w-full px-3 py-2 bg-background/50 border border-white/10 rounded-lg focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary text-text-primary placeholder:text-gray-600 transition-all"
                                placeholder="Age"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-secondary mb-1">Role</label>
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                className="block w-full px-3 py-2 bg-background/50 border border-white/10 rounded-lg focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary text-text-primary appearance-none cursor-not-allowed opacity-70"
                                disabled
                                title="Role is assigned automatically"
                            >
                                <option value="USER">User (Default)</option>
                                <option value="MESS_SECRETARY">Mess Secretary</option>
                                <option value="PMC">PMC</option>
                                <option value="ADMIN">Admin</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">Password</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-text-secondary group-focus-within:text-secondary transition-colors" />
                            </div>
                            <input
                                name="password"
                                type="password"
                                required
                                value={formData.password}
                                onChange={handleChange}
                                className="block w-full pl-10 pr-3 py-2 bg-background/50 border border-white/10 rounded-lg focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary text-text-primary placeholder:text-gray-600 transition-all"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full flex justify-center py-3 px-4 rounded-lg text-sm font-bold text-white bg-gradient-to-r from-secondary to-accent hover:opacity-90 transition-all shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_25px_rgba(139,92,246,0.5)] mt-6"
                    >
                        Create Account
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <p className="text-sm text-text-secondary">
                        Already have an account?{' '}
                        <Link to="/login" className="font-medium text-secondary hover:text-accent transition-colors">
                            Sign in
                        </Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
