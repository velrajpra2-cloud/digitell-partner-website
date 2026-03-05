"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Briefcase, Image as ImageIcon, MessageSquare, FileText, Home, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";

const navItems = [
    { name: "Overview & Contacts", href: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Homepage Config", href: "/admin/dashboard/homepage", icon: Home },
    { name: "Services", href: "/admin/dashboard/services", icon: Briefcase },
    { name: "Portfolio", href: "/admin/dashboard/portfolio", icon: ImageIcon },
    { name: "Testimonials", href: "/admin/dashboard/testimonials", icon: MessageSquare },
    { name: "Blog", href: "/admin/dashboard/blog", icon: FileText },
    { name: "Brand Audits", href: "/admin/dashboard/brand-audits", icon: ImageIcon },
];

export default function Sidebar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            {/* Mobile Toggle */}
            <div className="md:hidden fixed top-0 left-0 w-full bg-black border-b border-white/10 p-4 z-50 flex justify-between items-center">
                <span className="font-bold text-lg text-white">Digitell Admin</span>
                <button onClick={() => setIsOpen(!isOpen)} className="text-white hover:text-accent">
                    {isOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Sidebar */}
            <div className={`fixed inset-y-0 left-0 z-40 w-64 glass border-r bg-black/95 transition-transform duration-300 md:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"} flex flex-col`}>
                <div className="p-6 hidden md:block">
                    <h2 className="text-2xl font-bold text-white tracking-tight">Digitell <span className="text-accent">Admin</span></h2>
                </div>

                <nav className="flex-1 mt-10 md:mt-0 px-4 space-y-2 overflow-y-auto">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setIsOpen(false)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive ? "bg-accent text-black font-semibold shadow-[0_0_10px_rgba(0,243,255,0.4)]" : "text-neutral-400 hover:bg-white/5 hover:text-white"}`}
                            >
                                <item.icon size={20} />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-white/10">
                    <button className="flex items-center gap-3 w-full px-4 py-3 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                        <LogOut size={20} />
                        Logout
                    </button>
                </div>
            </div>

            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 md:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}
        </>
    );
}
