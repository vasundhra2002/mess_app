import { motion } from "framer-motion";
import { UserPlus, Mail, Shield, ShieldCheck, MoreVertical } from "lucide-react";
import { useEffect, useState } from "react";
import { userService } from "../api/services";
import EditUserModal from "../components/EditUserModal";
import AddUserModal from "../components/AddUserModal";
import { toast } from "react-toastify";

const LoginManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [modalMode, setModalMode] = useState("edit"); // 'edit' or 'view'

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const response = await userService.getAll();
            setUsers(response.data);
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleViewUser = (user) => {
        setSelectedUser(user);
        setModalMode("view");
        setIsEditModalOpen(true);
    };

    const handleEditUser = (user) => {
        setSelectedUser(user);
        setModalMode("edit");
        setIsEditModalOpen(true);
    };

    return (
        <div className="space-y-6">
            <AddUserModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSuccess={fetchUsers}
            />

            <EditUserModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSuccess={fetchUsers}
                user={selectedUser}
                mode={modalMode}
            />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary">Login Management</h1>
                    <p className="text-text-secondary mt-1">Manage user access and roles.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary/90 rounded-lg text-white font-medium transition-colors shadow-[0_0_15px_rgba(139,92,246,0.4)]"
                >
                    <UserPlus className="w-4 h-4" />
                    <span>Add User</span>
                </button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center p-12 text-text-secondary">Loading users...</div>
            ) : users.length === 0 ? (
                <div className="flex items-center justify-center p-12 text-text-secondary">No users found</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {users.map((user, i) => (
                        <motion.div
                            key={user.id}
                            className="glass-panel p-6 rounded-2xl relative group hover:border-primary/30 transition-colors"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.1 }}
                        >
                            <div className="absolute top-4 right-4">
                                <button className="text-text-secondary hover:text-white transition-colors">
                                    <MoreVertical className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center text-xl font-bold text-white shadow-inner">
                                    {user.full_name ? user.full_name.charAt(0).toUpperCase() : '?'}
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-text-primary">{user.full_name}</h3>
                                    <div className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full mt-1 bg-green-500/10 text-green-400`}>
                                        <div className={`w-1.5 h-1.5 rounded-full bg-green-400`}></div>
                                        Active
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center gap-3 text-sm text-text-secondary bg-white/5 p-3 rounded-lg">
                                    <Mail className="w-4 h-4" />
                                    <span className="truncate">{user.email}</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-text-secondary bg-white/5 p-3 rounded-lg">
                                    {user.role === 'ADMIN' ? <ShieldCheck className="w-4 h-4 text-secondary" /> : <Shield className="w-4 h-4" />}
                                    <span>{user.role}</span>
                                </div>
                            </div>

                            <div className="mt-6 flex gap-3">
                                <button
                                    onClick={() => handleViewUser(user)}
                                    className="flex-1 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm font-medium transition-colors text-text-primary"
                                >
                                    View Profile
                                </button>
                                <button
                                    onClick={() => handleEditUser(user)}
                                    className="flex-1 py-2 border border-white/10 hover:bg-white/5 rounded-lg text-sm font-medium transition-colors text-text-primary"
                                >
                                    Edit
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LoginManagement;
