import { Bell, Search, UserCircle, X, Check } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect } from "react";
import { notificationService } from "../api/services";

const Navbar = () => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

    const fetchNotifications = async () => {
        try {
            const response = await notificationService.getAll();
            setNotifications(response.data);
            setUnreadCount(response.data.filter(n => !n.is_read).length);
        } catch (error) {
            console.error("Failed to fetch notifications", error);
        }
    };

    const markAllRead = async () => {
        try {
            await notificationService.markAllAsRead();
            fetchNotifications();
        } catch (error) {
            console.error("Failed to mark all read");
        }
    };

    useEffect(() => {
        if (user) {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
            return () => clearInterval(interval);
        }
    }, [user]);

    return (
        <header className="h-20 bg-surface/50 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-8 sticky top-0 z-40">
            {/* Left side (Breadcrumbs or title - Placeholder) */}
            <div>
                <h2 className="text-xl font-semibold text-text-primary">Dashboard</h2>
            </div>

            {/* Right side actions */}
            <div className="flex items-center gap-6">
                {/* Search Bar */}
                <div className="relative hidden md:block">
                    <Search className="w-5 h-5 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="bg-background border border-white/10 rounded-full pl-10 pr-4 py-2 text-text-primary focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-slate-600"
                    />
                </div>

                {/* Notifications */}
                <div className="relative">
                    <button
                        onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                        className="relative w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors text-text-secondary hover:text-primary"
                    >
                        <Bell className="w-5 h-5" />
                        {unreadCount > 0 && (
                            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.6)]"></span>
                        )}
                    </button>

                    {isNotificationsOpen && (
                        <>
                            <div className="fixed inset-0 z-40" onClick={() => setIsNotificationsOpen(false)} />
                            <div className="absolute right-0 mt-2 w-80 bg-surface border border-white/10 rounded-xl shadow-xl z-50 overflow-hidden backdrop-blur-xl">
                                <div className="p-4 border-b border-white/10 flex justify-between items-center">
                                    <h3 className="font-semibold text-text-primary">Notifications</h3>
                                    {unreadCount > 0 && (
                                        <button
                                            onClick={markAllRead}
                                            className="text-xs text-primary hover:text-primary/80"
                                        >
                                            Mark all read
                                        </button>
                                    )}
                                </div>
                                <div className="max-h-96 overflow-y-auto">
                                    {notifications.length === 0 ? (
                                        <div className="p-8 text-center text-text-secondary text-sm">
                                            No notifications
                                        </div>
                                    ) : (
                                        notifications.map((notif) => (
                                            <div
                                                key={notif.id}
                                                className={`p-4 border-b border-white/5 hover:bg-white/5 transition-colors ${!notif.is_read ? 'bg-primary/5' : ''}`}
                                            >
                                                <p className="text-sm text-text-primary mb-1">{notif.message}</p>
                                                <p className="text-xs text-text-secondary">{new Date(notif.created_at).toLocaleString()}</p>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Profile */}
                <div className="flex items-center gap-3 pl-6 border-l border-white/10 cursor-pointer group">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-medium text-text-primary group-hover:text-primary transition-colors">
                            {user?.full_name || "User"}
                        </p>
                        <p className="text-xs text-text-secondary">{user?.role || "Member"}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-secondary p-[2px]">
                        <div className="w-full h-full rounded-full bg-surface flex items-center justify-center">
                            <UserCircle className="w-full h-full text-text-secondary" />
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
