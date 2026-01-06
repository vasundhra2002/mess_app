import { motion, AnimatePresence } from "framer-motion";
import { X, User, Calendar, FileText, Info } from "lucide-react";

const ViewBookingModal = ({ isOpen, onClose, booking }) => {
    if (!isOpen || !booking) return null;

    const getStatusColor = (status) => {
        switch (status) {
            case "APPROVED": return "text-emerald-400 bg-emerald-400/10";
            case "PENDING_SECY": return "text-amber-400 bg-amber-400/10";
            case "PENDING_PMC": return "text-orange-400 bg-orange-400/10";
            case "REJECTED": return "text-red-400 bg-red-400/10";
            default: return "text-text-secondary bg-white/5";
        }
    };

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
                    className="relative w-full max-w-lg bg-surface border border-white/10 rounded-2xl p-6 shadow-xl overflow-hidden"
                >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                                Booking Details #{booking.id}
                            </h2>
                            <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition-colors text-text-secondary">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* User Info */}
                            <div className="flex items-start gap-4 p-4 bg-white/5 rounded-xl border border-white/5">
                                <div className="p-2 bg-secondary/20 rounded-lg text-secondary">
                                    <User className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-text-primary text-lg">{booking.user?.full_name || "Unknown User"}</h3>
                                    <p className="text-sm text-text-secondary">{booking.user?.email}</p>
                                    <p className="text-xs text-text-secondary mt-1 uppercase tracking-wider">{booking.user?.role}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-text-secondary uppercase tracking-wider flex items-center gap-1">
                                        <Calendar className="w-3 h-3" /> Start Date
                                    </label>
                                    <p className="text-text-primary font-medium">{new Date(booking.start_date).toLocaleString()}</p>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-medium text-text-secondary uppercase tracking-wider flex items-center gap-1">
                                        <Calendar className="w-3 h-3" /> End Date
                                    </label>
                                    <p className="text-text-primary font-medium">{new Date(booking.end_date).toLocaleString()}</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-medium text-text-secondary uppercase tracking-wider flex items-center gap-1">
                                    <FileText className="w-3 h-3" /> Reason
                                </label>
                                <p className="text-text-primary bg-background p-3 rounded-lg border border-white/10">{booking.reason}</p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-medium text-text-secondary uppercase tracking-wider flex items-center gap-1">
                                    <Info className="w-3 h-3" /> Status
                                </label>
                                <div>
                                    <span className={`inline-block px-3 py-1 rounded-lg text-sm font-bold ${getStatusColor(booking.status)}`}>
                                        {booking.status}
                                    </span>
                                </div>
                            </div>

                            {booking.remarks && (
                                <div className="space-y-2">
                                    <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Remarks</label>
                                    <p className="text-text-primary bg-background p-3 rounded-lg border border-white/10 italic text-sm">{booking.remarks}</p>
                                </div>
                            )}
                        </div>

                        <div className="mt-8 pt-4 border-t border-white/10 flex justify-end">
                            <button
                                onClick={onClose}
                                className="px-6 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-text-primary font-medium transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default ViewBookingModal;
