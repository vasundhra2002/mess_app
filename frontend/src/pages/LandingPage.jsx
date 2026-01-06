import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Building2, ShieldCheck, UserCheck } from "lucide-react";

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <header className="bg-white shadow-sm sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                        <Building2 className="text-primary h-8 w-8" />
                        <h1 className="text-2xl font-bold text-gray-900">Officers' Mess</h1>
                    </div>
                    <div className="space-x-4">
                        <Link to="/login" className="text-gray-600 hover:text-primary font-medium transition-colors">Login</Link>
                        <Link to="/register" className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-md">Register</Link>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <main className="flex-grow">
                <section className="relative bg-white overflow-hidden">
                    <div className="max-w-7xl mx-auto">
                        <div className="relative z-10 pb-8 bg-white sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
                            <main className="mt-10 mx-auto max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
                                <div className="sm:text-center lg:text-left">
                                    <motion.h1
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.5 }}
                                        className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl"
                                    >
                                        <span className="block xl:inline">Digitise your stay at</span>{' '}
                                        <span className="block text-primary xl:inline">The Officers' Mess</span>
                                    </motion.h1>
                                    <motion.p
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.5, delay: 0.2 }}
                                        className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0"
                                    >
                                        Seamlessly book rooms for TD or Leave. Experience a streamlined workflow with real-time approvals and transparent dashboarding.
                                    </motion.p>
                                    <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                                        <div className="rounded-md shadow">
                                            <Link to="/register" className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary hover:bg-blue-700 md:py-4 md:text-lg md:px-10">
                                                Get Started
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </main>
                        </div>
                    </div>
                    <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2 bg-gray-100 flex items-center justify-center">
                        <img
                            className="h-56 w-full object-cover sm:h-72 md:h-96 lg:w-full lg:h-full opacity-90"
                            src="https://images.unsplash.com/photo-1611892440504-42a792e24d32?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
                            alt="Mess Room"
                        />
                    </div>
                </section>

                {/* Features */}
                <section className="py-12 bg-gray-50">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                            <div className="p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow">
                                <div className="mx-auto w-12 h-12 bg-blue-100 text-primary rounded-full flex items-center justify-center mb-4">
                                    <UserCheck size={24} />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Role Based Access</h3>
                                <p className="text-gray-500">Secure access for Officers, Mess Secretary, and PMC with tailored dashboards.</p>
                            </div>
                            <div className="p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow">
                                <div className="mx-auto w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mb-4">
                                    <ShieldCheck size={24} />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Secure & Private</h3>
                                <p className="text-gray-500">Encrypted data and secure authentication protocols to keep your information safe.</p>
                            </div>
                            <div className="p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow">
                                <div className="mx-auto w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                                    <Building2 size={24} />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Easy Booking</h3>
                                <p className="text-gray-500">Submit, track, and manage your room requisitions with just a few clicks.</p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
