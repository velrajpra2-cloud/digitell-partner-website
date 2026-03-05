"use client";
import { useState } from "react";
import { Lock } from "lucide-react";

export default function AdminLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // This is a placeholder for Firebase Auth login logic
    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        alert("Firebase Auth will be integrated here.");
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-black text-white px-6">
            <div className="glass-card w-full max-w-md p-8 shadow-2xl relative overflow-hidden">
                {/* Decorative glow */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/30 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-accent/30 rounded-full blur-3xl" />

                <div className="relative z-10">
                    <div className="flex justify-center mb-6">
                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                            <Lock className="text-accent" size={28} />
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold text-center mb-2">Admin Access</h1>
                    <p className="text-center text-neutral-400 mb-8">Sign in to manage Digitell Partner</p>

                    <form onSubmit={handleLogin} className="flex flex-col gap-5">
                        <div>
                            <label className="text-sm font-medium text-neutral-400 mb-1 block">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent transition-colors"
                                placeholder="admin@digitell.com"
                                required
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-neutral-400 mb-1 block">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent transition-colors"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                        <button type="submit" className="w-full py-3 mt-2 rounded-lg bg-accent text-black font-bold hover:bg-white hover:shadow-[0_0_20px_rgba(255,255,255,0.4)] transition-all duration-300">
                            Secure Login
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
