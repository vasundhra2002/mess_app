import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";

const Layout = ({ children }) => {
    return (
        <div className="min-h-screen bg-background text-text-primary font-sans selection:bg-primary selection:text-white flex">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content Area */}
            {/* Add padding-left equal to collapsed sidebar width (80px) */}
            <div className="flex-1 flex flex-col min-h-screen pl-[80px] w-full">

                {/* Navbar */}
                <Navbar />

                {/* Page Content */}
                <main className="flex-1 p-8 overflow-x-hidden">
                    {children}
                </main>

                {/* Footer */}
                <Footer />
            </div>
        </div>
    );
};

export default Layout;
