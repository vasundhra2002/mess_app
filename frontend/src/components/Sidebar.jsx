import { motion } from "framer-motion";
import {
    LayoutDashboard,
    CalendarDays,
    UserCog,
    LogOut,
    Menu,
    ChevronRight,
    UtensilsCrossed
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import clsx from "clsx";

const Sidebar = () => {
    const [isHovered, setIsHovered] = useState(false);
    const location = useLocation();
    const { user, logout } = useAuth(); // Hook usage

    // Menu Items
    const menuItems = [
        { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard", roles: ["USER", "ADMIN", "MESS_SECRETARY", "PMC", "MESS_MANAGER"] },
        { icon: CalendarDays, label: "Bookings", path: "/bookings", roles: ["ADMIN", "MESS_SECRETARY", "PMC"] },
        { icon: UserCog, label: "Login Mgmt", path: "/login-management", roles: ["ADMIN"] },
    ].filter(item => user && item.roles.includes(user.role));

    const isActive = (path) => location.pathname === path;

    return (
        <motion.div
            className="h-screen bg-surface border-r border-white/10 flex flex-col fixed left-0 top-0 z-50 overflow-hidden"
            initial={{ width: "80px" }}
            animate={{ width: isHovered ? "280px" : "80px" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Logo Section */}
            <div className="h-20 flex items-center justify-center border-b border-white/10 relative">
                <div className="flex items-center gap-3 w-full px-6 overflow-hidden">
                    <div className="min-w-[32px] flex justify-center">
                        <UtensilsCrossed className="w-8 h-8 text-primary" />
                    </div>
                    <motion.span
                        className="text-xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary whitespace-nowrap"
                        animate={{ opacity: isHovered ? 1 : 0 }}
                    >
                        OFFICERS MESS
                    </motion.span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-8 px-4 flex flex-col gap-2">
                {menuItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={clsx(
                            "flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden",
                            isActive(item.path)
                                ? "bg-primary/20 text-primary shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                                : "text-text-secondary hover:text-white hover:bg-white/5"
                        )}
                    >
                        {isActive(item.path) && (
                            <motion.div
                                layoutId="active-indicator"
                                className="absolute left-0 top-0 bottom-0 w-1 bg-primary"
                            />
                        )}

                        <div className="min-w-[24px] flex justify-center">
                            <item.icon className={clsx(
                                "w-6 h-6 transition-transform duration-300",
                                isActive(item.path) ? "scale-110" : "group-hover:scale-110"
                            )} />
                        </div>

                        <motion.span
                            className="text-lg font-medium whitespace-nowrap"
                            animate={{ opacity: isHovered ? 1 : 0, x: isHovered ? 0 : 20 }}
                        >
                            {item.label}
                        </motion.span>
                    </Link>
                ))}
            </nav>

            {/* Footer / Logout */}
            <div className="p-4 border-t border-white/10">
                <button
                    onClick={logout}
                    className="w-full flex items-center gap-4 px-4 py-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-all group whitespace-nowrap overflow-hidden"
                >
                    <div className="min-w-[24px] flex justify-center">
                        <LogOut className="w-6 h-6" />
                    </div>
                    <motion.span
                        className="font-medium"
                        animate={{ opacity: isHovered ? 1 : 0 }}
                    >
                        Logout
                    </motion.span>
                </button>
            </div>
        </motion.div>
    );
};

export default Sidebar;
