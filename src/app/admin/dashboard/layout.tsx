import { ReactNode } from "react";
import Sidebar from "@/components/admin/Sidebar";

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-screen bg-black text-white relative">
            <Sidebar />
            <main className="flex-1 md:ml-64 pt-16 md:pt-0 pb-10 min-h-screen overflow-y-auto">
                <div className="p-6 md:p-10 max-w-6xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
