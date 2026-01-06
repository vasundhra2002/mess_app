import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { userService } from "../api/services";

const EditUserModal = ({ isOpen, onClose, onSuccess, user, mode = "edit" }) => {
    const [formData, setFormData] = useState({
        email: "",
        full_name: "",
        role: "USER",
        age: ""
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            setFormData({
                email: user.email || "",
                full_name: user.full_name || "",
                role: user.role || "USER",
                age: user.age || ""
            });
        }
    }, [user]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await userService.update(user.id, formData);
            toast.success("User updated successfully!");
            onSuccess();
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.detail || "Failed to update user");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const isViewMode = mode === "view";

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                />

                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className="relative w-full max-w-md bg-surface border border-white/10 rounded-2xl p-6 shadow-xl overflow-hidden"
                >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                                {isViewMode ? "User Profile" : "Edit User"}
                            </h2>
                            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition-colors text-text-secondary">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-text-secondary">Full Name</label>
                                <input
                                    type="text"
                                    name="full_name"
                                    disabled={isViewMode}
                                    value={formData.full_name}
                                    onChange={handleChange}
                                    className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-secondary/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-text-secondary">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    disabled={isViewMode}
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-secondary/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-text-secondary">Role</label>
                                <select
                                    name="role"
                                    disabled={isViewMode}
                                    value={formData.role}
                                    onChange={handleChange}
                                    className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-secondary/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-white"
                                >
                                    <option value="USER" className="bg-surface text-white">USER</option>
                                    <option value="ADMIN" className="bg-surface text-white">ADMIN</option>
                                    <option value="MESS_SECRETARY" className="bg-surface text-white">MESS_SECRETARY</option>
                                    <option value="PMC" className="bg-surface text-white">PMC</option>
                                    <option value="MESS_MANAGER" className="bg-surface text-white">MESS_MANAGER</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-text-secondary">Age</label>
                                <input
                                    type="text"
                                    name="age"
                                    disabled={isViewMode}
                                    value={formData.age}
                                    onChange={handleChange}
                                    className="w-full bg-background border border-white/10 rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-secondary/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                />
                            </div>

                            {!isViewMode && (
                                <div className="pt-2">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full py-3 bg-gradient-to-r from-secondary to-violet-400 rounded-xl text-white font-bold shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_25px_rgba(139,92,246,0.5)] transition-all transform hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100"
                                    >
                                        {loading ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            )}
                        </form>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default EditUserModal;
