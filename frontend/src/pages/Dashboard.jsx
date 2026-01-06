import { motion } from "framer-motion";
import { Utensils, Users, CalendarCheck, TrendingUp, Plus, Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { bookingService, userService } from "../api/services";
import { useAuth } from "../context/AuthContext";
import CreateBookingModal from "../components/CreateBookingModal";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['#10B981', '#F59E0B', '#F97316', '#EF4444', '#3B82F6']; // Emerald, Amber, Orange, Red, Blue

const StatusPieChart = ({ data }) => {
    // Process data to count statuses
    const statusCounts = data.reduce((acc, curr) => {
        acc[curr.status] = (acc[curr.status] || 0) + 1;
        return acc;
    }, {});

    const chartData = Object.keys(statusCounts).map(key => ({
        name: key.replace('_', ' '),
        value: statusCounts[key]
    }));

    return (
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip
                        contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px' }}
                        itemStyle={{ color: '#e2e8f0' }}
                    />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};

const BookingCalendar = ({ bookings }) => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

    const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
    const firstDay = getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());

    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const blanks = Array.from({ length: firstDay }, (_, i) => i);

    const monthNames = ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
    const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

    const isToday = (day) => {
        const today = new Date();
        return day === today.getDate() &&
            currentDate.getMonth() === today.getMonth() &&
            currentDate.getFullYear() === today.getFullYear();
    };

    const getBookingsForDay = (day) => {
        if (!bookings) return [];
        const dateStr = new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toISOString().split('T')[0];
        return bookings.filter(b => b.status === 'APPROVED' && b.start_date && b.start_date.startsWith(dateStr));
    };

    return (
        <div className="glass-panel p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-text-primary">
                    {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </h3>
                <div className="flex gap-2">
                    <button onClick={prevMonth} className="p-2 hover:bg-white/10 rounded-lg text-text-secondary">
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button onClick={nextMonth} className="p-2 hover:bg-white/10 rounded-lg text-text-secondary">
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-7 gap-2 mb-2 text-center text-sm font-medium text-text-secondary">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d}>{d}</div>)}
            </div>

            <div className="grid grid-cols-7 gap-2">
                {blanks.map(i => <div key={`blank-${i}`} className="h-24 rounded-xl bg-white/5 opacity-30"></div>)}
                {days.map(day => {
                    const dayBookings = getBookingsForDay(day);
                    const hasBookings = dayBookings.length > 0;
                    return (
                        <div key={day} className={`h-24 rounded-xl border border-white/5 p-2 flex flex-col ${isToday(day) ? 'bg-primary/10 border-primary/30' : 'bg-surface hover:bg-white/5'}`}>
                            <span className={`text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full ${isToday(day) ? 'bg-primary text-white' : 'text-text-secondary'}`}>
                                {day}
                            </span>
                            <div className="flex-1 mt-1 overflow-y-auto custom-scrollbar space-y-1">
                                {dayBookings.map(b => (
                                    <div key={b.id} className="text-[10px] bg-green-500/20 text-green-300 px-1 py-0.5 rounded truncate" title={b.reason}>
                                        {b.user?.full_name || "Booking"}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const colorVariants = {
    primary: "bg-primary/10 text-primary",
    secondary: "bg-secondary/10 text-secondary",
    accent: "bg-accent/10 text-accent",
    "emerald-500": "bg-emerald-500/10 text-emerald-500"
};

const InfoCard = ({ title, value, icon: Icon, color, delay }) => {
    const colorClass = colorVariants[color] || "bg-white/10 text-white";

    return (
        <motion.div
            className="glass-panel p-6 rounded-2xl relative overflow-hidden group"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.5 }}
        >
            <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/5 group-hover:bg-white/10 transition-colors blur-xl`}></div>
            <div className="relative z-10 flex justify-between items-start">
                <div>
                    <p className="text-text-secondary text-sm font-medium mb-1">{title}</p>
                    <h3 className="text-3xl font-bold text-text-primary">{value}</h3>
                </div>
                <div className={`p-3 rounded-xl ${colorClass}`}>
                    <Icon className="w-6 h-6" />
                </div>
            </div>
        </motion.div>
    );
};

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        bookings: 0,
        activeMembers: 0,
        meals: 0,
        revenue: "₹0"
    });
    const [recentBookings, setRecentBookings] = useState([]);
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

    const fetchData = async () => {
        try {
            // Fetch bookings (backend automatically filters by user role)
            const bookingsRes = await bookingService.getAll(0, 50); // Get more for users
            setRecentBookings(bookingsRes.data);

            if (user?.role !== 'USER') {
                // Only fetch aggregate stats for Admins/Officers
                const allBookingsRes = await bookingService.getAll(0, 1000); // Fetch all for stats
                const usersRes = await userService.getAll();

                setStats({
                    bookings: allBookingsRes.data.length,
                    activeMembers: usersRes.data.length,
                    meals: allBookingsRes.data.length, // approximation
                    revenue: `₹${allBookingsRes.data.length * 150}`
                });
            }
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
        }
    };

    useEffect(() => {
        if (user) fetchData();
    }, [user]);

    const isUser = user?.role === 'USER';

    return (
        <div className="space-y-8">
            <CreateBookingModal
                isOpen={isBookingModalOpen}
                onClose={() => setIsBookingModalOpen(false)}
                onSuccess={fetchData}
            />

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
                        Welcome, {user?.full_name || "User"}
                    </h1>
                    <p className="text-text-secondary mt-2">
                        {isUser ? "Manage your mess bookings here." : "Here's what's happening in the mess today."}
                    </p>
                </div>
                {isUser && (
                    <button
                        onClick={() => setIsBookingModalOpen(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/90 rounded-xl text-white font-bold transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:shadow-[0_0_25px_rgba(6,182,212,0.6)]"
                    >
                        <Plus className="w-5 h-5" />
                        <span>New Booking</span>
                    </button>
                )}
            </div>

            {/* Admin/Officer Stats Grid */}
            {!isUser && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <InfoCard
                        title="Total Bookings"
                        value={stats.bookings}
                        icon={CalendarCheck}
                        color="primary"
                        delay={0.1}
                    />
                    <InfoCard
                        title="Active Members"
                        value={stats.activeMembers}
                        icon={Users}
                        color="secondary"
                        delay={0.2}
                    />
                    <InfoCard
                        title="Today's Meals"
                        value={stats.meals}
                        icon={Utensils}
                        color="accent"
                        delay={0.3}
                    />
                    <InfoCard
                        title="Revenue"
                        value={stats.revenue}
                        icon={TrendingUp}
                        color="emerald-500"
                        delay={0.4}
                    />
                </div>
            )}

            {/* Bookings List (Different layout for User vs Admin) */}
            <div className={!isUser ? "grid grid-cols-1 lg:grid-cols-3 gap-8" : "w-full"}>

                {/* Admin/Manager Chart Section */}
                {!isUser && (
                    <div className="lg:col-span-2 space-y-6">
                        {/* Calendar for Manager */}
                        {user?.role === 'MESS_MANAGER' && (
                            <BookingCalendar bookings={recentBookings || []} />
                        )}

                        {/* Charts */}
                        {(user?.role === 'ADMIN' || user?.role === 'MESS_SECRETARY' || user?.role === 'MESS_MANAGER') && (
                            <motion.div
                                className="glass-panel p-6 rounded-2xl h-[400px]"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                            >
                                <h3 className="text-xl font-semibold mb-6">Booking Analytics</h3>
                                <StatusPieChart data={recentBookings || []} />
                            </motion.div>
                        )}
                    </div>
                )}

                {/* Recent Bookings List (Full width for User, Side panel for Admin) */}
                <motion.div
                    className={`glass-panel p-6 rounded-2xl ${isUser ? 'min-h-[400px]' : 'h-[400px]'} overflow-hidden flex flex-col`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <h3 className="text-xl font-semibold mb-4">{isUser ? "My Bookings" : "Recent Bookings"}</h3>
                    <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar flex-1">
                        {recentBookings.map((item) => (
                            <div key={item.id} className="flex items-center gap-4 p-4 rounded-xl hover:bg-white/5 transition-colors border border-white/5 bg-white/[0.02]">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${item.status === 'APPROVED' ? 'bg-green-500/20 text-green-400' :
                                    item.status === 'REJECTED' ? 'bg-red-500/20 text-red-400' :
                                        'bg-primary/20 text-primary'
                                    }`}>
                                    <CalendarIcon className="w-5 h-5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-1">
                                        <p className="font-bold text-text-primary">
                                            {new Date(item.start_date).toLocaleDateString()}
                                        </p>
                                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${item.status === 'APPROVED' ? 'bg-green-500/10 text-green-400' :
                                            item.status === 'REJECTED' ? 'bg-red-500/10 text-red-400' :
                                                'bg-yellow-500/10 text-yellow-400'
                                            }`}>
                                            {item.status}
                                        </span>
                                    </div>
                                    <p className="text-sm text-text-secondary truncate">{item.reason}</p>
                                </div>
                            </div>
                        ))}
                        {recentBookings.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-48 text-text-secondary">
                                <Calendar className="w-12 h-12 mb-2 opacity-20" />
                                <p>No bookings found</p>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Dashboard;
