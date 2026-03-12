import Sidebar from "../assets/components/admin/Sidebar";
import Topbar from "../assets/components/admin/Topbar";

const AdminLayout = ({ children }) => {
    return (
        <div className="flex min-h-screen bg-[#050b24] text-white overflow-x-hidden">
            <Sidebar />

            <main className="flex-1 p-8 max-w-full overflow-x-hidden">
                <Topbar />
                <div className="max-w-full overflow-x-hidden">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
