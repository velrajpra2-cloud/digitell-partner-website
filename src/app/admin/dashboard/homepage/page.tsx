"use client";
import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Save } from "lucide-react";

export default function HomepageAdmin() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        heroHeadline: "We Build Brands That Grow Online",
        heroSubtext: "A premium branding & digital marketing agency dedicated to empowering startups and businesses with powerful online presence.",
        cta1: "Start Your Project",
        cta2: "View Our Work",
        aboutTitle: "We Are Digitell Partner",
        aboutDescription: "We specialize in driving growth, crafting memorable identities, and designing beautiful user experiences."
    });

    const fetchConfig = async () => {
        try {
            const docRef = doc(db, "site_config", "homepage");
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                setForm(docSnap.data() as any);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchConfig();
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await setDoc(doc(db, "site_config", "homepage"), form, { merge: true });
            alert("Homepage configuration saved successfully!");
        } catch (e) {
            console.error(e);
            alert("Failed to save configuration. Please check Firebase permissions.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="max-w-4xl">
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">Homepage Designer</h1>
                <p className="text-neutral-400">Manage the core copy and text displayed on the main landing page directly.</p>
            </div>

            {loading ? (
                <p>Loading settings...</p>
            ) : (
                <form onSubmit={handleSave} className="flex flex-col gap-8">

                    <div className="glass-card p-8">
                        <h2 className="text-xl font-bold text-accent mb-6 border-b border-white/10 pb-4">Hero Section Settings</h2>
                        <div className="flex flex-col gap-5">
                            <div>
                                <label className="text-sm font-medium text-neutral-400 mb-1 block">Hero Headline</label>
                                <input
                                    type="text"
                                    value={form.heroHeadline}
                                    onChange={e => setForm({ ...form, heroHeadline: e.target.value })}
                                    className="w-full bg-black/50 border border-white/20 rounded-lg p-3 text-white focus:outline-none focus:border-accent text-lg font-bold"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-neutral-400 mb-1 block">Hero Subtext</label>
                                <textarea
                                    rows={3}
                                    value={form.heroSubtext}
                                    onChange={e => setForm({ ...form, heroSubtext: e.target.value })}
                                    className="w-full bg-black/50 border border-white/20 rounded-lg p-3 text-white focus:outline-none focus:border-accent"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-neutral-400 mb-1 block">Primary CTA Text</label>
                                    <input
                                        type="text"
                                        value={form.cta1}
                                        onChange={e => setForm({ ...form, cta1: e.target.value })}
                                        className="w-full bg-black/50 border border-white/20 rounded-lg p-3 text-white focus:outline-none focus:border-accent"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-neutral-400 mb-1 block">Secondary CTA Text</label>
                                    <input
                                        type="text"
                                        value={form.cta2}
                                        onChange={e => setForm({ ...form, cta2: e.target.value })}
                                        className="w-full bg-black/50 border border-white/20 rounded-lg p-3 text-white focus:outline-none focus:border-accent"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-8">
                        <h2 className="text-xl font-bold text-accent mb-6 border-b border-white/10 pb-4">About Section Information</h2>
                        <div className="flex flex-col gap-5">
                            <div>
                                <label className="text-sm font-medium text-neutral-400 mb-1 block">About Section Title</label>
                                <input
                                    type="text"
                                    value={form.aboutTitle}
                                    onChange={e => setForm({ ...form, aboutTitle: e.target.value })}
                                    className="w-full bg-black/50 border border-white/20 rounded-lg p-3 text-white focus:outline-none focus:border-accent uppercase tracking-wider"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-neutral-400 mb-1 block">Mission / About Description</label>
                                <textarea
                                    rows={5}
                                    value={form.aboutDescription}
                                    onChange={e => setForm({ ...form, aboutDescription: e.target.value })}
                                    className="w-full bg-black/50 border border-white/20 rounded-lg p-3 text-white focus:outline-none focus:border-accent"
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center justify-center gap-2 w-full py-4 rounded-xl bg-accent hover:bg-white text-black font-extrabold text-lg transition-all duration-300 shadow-[0_0_20px_rgba(0,243,255,0.2)] hover:shadow-[0_0_20px_rgba(255,255,255,0.4)]"
                    >
                        <Save size={24} /> {saving ? "Applying Config..." : "Publish Live Site Config"}
                    </button>

                </form>
            )}
        </div>
    );
}
