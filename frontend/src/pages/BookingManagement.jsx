import { motion } from "framer-motion";
import { Filter, Search, MoreHorizontal, Check, X, Eye, Trash2, RotateCcw, CornerUpLeft, Edit } from "lucide-react";
import { useEffect, useState } from "react";
import { bookingService } from "../api/services";
import CreateBookingModal from "../components/CreateBookingModal";
import ViewBookingModal from "../components/ViewBookingModal";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const BookingManagement = () => {
    const { user } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const fetchBookings = async (background = false) => {
        if (!background) setLoading(true);
        try {
            const response = await bookingService.getAll(0, 100);
            setBookings(response.data);
        } catch (error) {
            console.error("Failed to fetch bookings", error);
            toast.error("Failed to load bookings");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleStatusUpdate = async (id, newStatus, e) => {
        if (e) {
            e.stopPropagation();
        }
        try {
            console.log(`Attempting to update booking ${id} to ${newStatus} by user`, user);
            await bookingService.update(id, { status: newStatus });

            // Optimistic Update: Update local state immediately
            setBookings(prev => prev.map(b =>
                b.id === id ? { ...b, status: newStatus } : b
            ));

            toast.success(`Booking ${newStatus.toLowerCase().replace('_', ' ')}`);
            fetchBookings(true);
        } catch (error) {
            console.error("Failed to update status", error);
            let message = "Failed to update booking status";
            if (error.response?.data?.detail) {
                const detail = error.response.data.detail;
                if (typeof detail === 'string') message = detail;
                else if (Array.isArray(detail)) message = detail.map(e => e.msg).join(', ');
                else message = JSON.stringify(detail);
            }
            toast.error(message);
        }
    };

    const handleViewBooking = (booking) => {
        setSelectedBooking(booking);
        setIsViewModalOpen(true);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "APPROVED": return "text-emerald-400 bg-emerald-400/10";
            case "PENDING_SECY": return "text-amber-400 bg-amber-400/10";
            case "PENDING_PMC": return "text-orange-400 bg-orange-400/10";
            case "CHANGES_REQUESTED": return "text-blue-400 bg-blue-400/10";
            case "REJECTED": return "text-red-400 bg-red-400/10";
            default: return "text-text-secondary bg-white/5";
        }
    };

    return (
        <div className="space-y-6">
            <CreateBookingModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSuccess={fetchBookings}
            />

            <ViewBookingModal
                isOpen={isViewModalOpen}
                onClose={() => setIsViewModalOpen(false)}
                booking={selectedBooking}
            />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary">Booking Management</h1>
                    <p className="text-text-secondary mt-1">Manage and track all mess bookings.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => fetchBookings(false)}
                        className="flex items-center gap-2 px-4 py-2 bg-surface border border-white/10 rounded-lg hover:bg-white/5 transition-colors text-text-primary"
                        title="Refresh"
                    >
                        <RotateCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <div className="relative">
                        <button
                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                            className={`flex items-center gap-2 px-4 py-2 bg-surface border border-white/10 rounded-lg hover:bg-white/5 transition-colors text-text-primary ${filterStatus !== 'ALL' ? 'border-primary/50 text-primary' : ''}`}
                        >
                            <Filter className="w-4 h-4" />
                            <span>{filterStatus === 'ALL' ? 'Filter' : filterStatus.replace('_', ' ')}</span>
                        </button>

                        {isFilterOpen && (
                            <>
                                <div className="fixed inset-0 z-10" onClick={() => setIsFilterOpen(false)} />
                                <div className="absolute right-0 mt-2 w-48 bg-surface border border-white/10 rounded-xl shadow-xl z-20 overflow-hidden backdrop-blur-xl">
                                    {['ALL', 'PENDING_SECY', 'PENDING_PMC', 'APPROVED', 'REJECTED'].map((status) => (
                                        <button
                                            key={status}
                                            onClick={() => {
                                                setFilterStatus(status);
                                                setIsFilterOpen(false);
                                            }}
                                            className={`w-full text-left px-4 py-3 text-sm hover:bg-white/5 transition-colors flex items-center justify-between ${filterStatus === status ? 'text-primary bg-primary/5' : 'text-text-secondary'}`}
                                        >
                                            {status.replace('_', ' ')}
                                            {filterStatus === status && <Check className="w-4 h-4" />}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 rounded-lg text-white font-medium transition-colors shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                    >
                        <span>New Booking</span>
                    </button>
                </div>
            </div>

            {/* Table Container */}
            <motion.div
                className="glass-panel rounded-2xl overflow-hidden"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div className="p-4 border-b border-white/10 flex items-center justify-center md:justify-between">
                    <h3 className="font-semibold text-lg hidden md:block">All Bookings</h3>
                    <div className="relative w-full md:w-64">
                        <Search className="w-4 h-4 text-text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            placeholder="Search bookings..."
                            className="w-full bg-background border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-primary/50 transition-all text-text-primary"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white/5 text-text-secondary text-sm border-b border-white/10">
                                <th className="p-4 font-medium">ID</th>
                                <th className="p-4 font-medium">Requesting Guest</th>
                                <th className="p-4 font-medium">Reason</th>
                                <th className="p-4 font-medium">Dates</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {loading ? (
                                <tr><td colSpan="6" className="p-8 text-center text-text-secondary">Loading...</td></tr>
                            ) : bookings.filter(b => filterStatus === 'ALL' || b.status === filterStatus).length === 0 ? (
                                <tr><td colSpan="6" className="p-8 text-center text-text-secondary">No bookings found</td></tr>
                            ) : (
                                bookings
                                    .filter(b => filterStatus === 'ALL' || b.status === filterStatus)
                                    .map((booking) => (
                                        <tr
                                            key={booking.id}
                                            onClick={() => handleViewBooking(booking)}
                                            className="border-b border-white/5 hover:bg-white/5 transition-colors group cursor-pointer"
                                        >
                                            <td className="p-4 font-medium text-text-primary">#{booking.id}</td>
                                            <td className="p-4 font-medium text-text-primary">
                                                {booking.user?.full_name || "Unknown"}
                                            </td>
                                            <td className="p-4 truncate max-w-[200px]">{booking.reason}</td>
                                            <td className="p-4 text-xs text-text-secondary">
                                                {new Date(booking.start_date).toLocaleDateString()} - {new Date(booking.end_date).toLocaleDateString()}
                                            </td>
                                            <td className="p-4">
                                                <span className={`px-2 py-1 rounded-md text-xs font-medium ${getStatusColor(booking.status)}`}>
                                                    {booking.status}
                                                </span>
                                            </td>
                                            <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                                                <div className="flex items-center justify-end gap-2 transition-opacity">
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleViewBooking(booking); }}
                                                        className="p-1 hover:bg-primary/20 text-primary rounded transition-colors"
                                                        title="View Details"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </button>

                                                    {/* Withdraw Button for Users */}
                                                    {user?.role === 'USER' && booking.status === 'PENDING_SECY' && booking.user_id === user.id && (
                                                        <button
                                                            onClick={async (e) => {
                                                                e.stopPropagation();
                                                                if (window.confirm("Are you sure you want to withdraw this request?")) {
                                                                    try {
                                                                        await bookingService.delete(booking.id);

                                                                        // Optimistic Update: Remove from local state immediately
                                                                        setBookings(prev => prev.filter(b => b.id !== booking.id));

                                                                        toast.success("Booking withdrawn successfully");
                                                                        fetchBookings(true);
                                                                    } catch (error) {
                                                                        console.error("Values", error);
                                                                        toast.error(error.response?.data?.detail || "Failed to withdraw");
                                                                    }
                                                                }
                                                            }}
                                                            className="p-1 hover:bg-red-500/20 text-red-400 rounded transition-colors"
                                                            title="Withdraw Request"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    )}

                                                    {/* Only show actions for pending bookings */}
                                                    {['PENDING_SECY', 'PENDING_PMC', 'CHANGES_REQUESTED'].includes(booking.status) && (
                                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            {/* User Actions */}
                                                            {booking.status === 'CHANGES_REQUESTED' && user?.role === 'USER' && (
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        // Simulating resubmit for now. Ideally open edit modal.
                                                                        if (window.confirm("Resubmit to Secretary?")) {
                                                                            handleStatusUpdate(booking.id, 'PENDING_SECY', e);
                                                                        }
                                                                    }}
                                                                    className="p-1 hover:bg-blue-500/20 text-blue-400 rounded transition-colors"
                                                                    title="Resubmit to Secretary"
                                                                >
                                                                    <Check className="w-4 h-4" />
                                                                </button>
                                                            )}

                                                            {/* Secretary Actions */}
                                                            {user?.role === 'MESS_SECRETARY' && booking.status === 'PENDING_SECY' && (
                                                                <>
                                                                    <button
                                                                        onClick={(e) => handleStatusUpdate(booking.id, 'PENDING_PMC', e)}
                                                                        className="p-1 hover:bg-green-500/20 text-green-400 rounded transition-colors"
                                                                        title="Forward to PMC"
                                                                    >
                                                                        <Check className="w-4 h-4" />
                                                                    </button>
                                                                    <button
                                                                        onClick={(e) => handleStatusUpdate(booking.id, 'CHANGES_REQUESTED', e)}
                                                                        className="p-1 hover:bg-yellow-500/20 text-yellow-400 rounded transition-colors"
                                                                        title="Return to User"
                                                                    >
                                                                        <CornerUpLeft className="w-4 h-4" />
                                                                    </button>
                                                                </>
                                                            )}

                                                            {/* PMC Actions */}
                                                            {user?.role === 'PMC' && booking.status === 'PENDING_PMC' && (
                                                                <>
                                                                    <button
                                                                        onClick={(e) => handleStatusUpdate(booking.id, 'APPROVED', e)}
                                                                        className="p-1 hover:bg-green-500/20 text-green-400 rounded transition-colors"
                                                                        title="Approve"
                                                                    >
                                                                        <Check className="w-4 h-4" />
                                                                    </button>
                                                                    <button
                                                                        onClick={(e) => handleStatusUpdate(booking.id, 'PENDING_SECY', e)}
                                                                        className="p-1 hover:bg-yellow-500/20 text-yellow-400 rounded transition-colors"
                                                                        title="Return to Secretary"
                                                                    >
                                                                        <CornerUpLeft className="w-4 h-4" />
                                                                    </button>
                                                                </>
                                                            )}

                                                            {/* Reject Button (Global for Secy/PMC) */}
                                                            {((user?.role === 'MESS_SECRETARY' && booking.status === 'PENDING_SECY') ||
                                                                (user?.role === 'PMC' && booking.status === 'PENDING_PMC')) && (
                                                                    <button
                                                                        onClick={(e) => handleStatusUpdate(booking.id, 'REJECTED', e)}
                                                                        className="p-1 hover:bg-red-500/20 text-red-400 rounded transition-colors"
                                                                        title="Reject"
                                                                    >
                                                                        <X className="w-4 h-4" />
                                                                    </button>
                                                                )}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Placeholder */}
                <div className="p-4 border-t border-white/10 flex items-center justify-between text-sm text-text-secondary">
                    <span>Showing {bookings.filter(b => filterStatus === 'ALL' || b.status === filterStatus).length} bookings</span>
                    <div className="flex gap-2">
                        <button className="px-3 py-1 rounded bg-white/5 hover:bg-white/10 transition-colors disabled:opacity-50">Prev</button>
                        <button className="px-3 py-1 rounded bg-white/5 hover:bg-white/10 transition-colors disabled:opacity-50">Next</button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default BookingManagement;
