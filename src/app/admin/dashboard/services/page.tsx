"use client";
import { useEffect, useState } from "react";
import { collection, query, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Edit2, Trash2, Plus, X } from "lucide-react";

interface Service {
    id: string;
    title: string;
    description: string;
    iconName: string;
}

export default function ServicesAdmin() {
    const [services, setServices] = useState<Service[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form, setForm] = useState({ id: "", title: "", description: "", iconName: "" });

    const fetchServices = async () => {
        try {
            const q = query(collection(db, "services"));
            const snap = await getDocs(q);
            const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Service[];
            setServices(data);
        } catch (e) { console.error(e); } finally { setLoading(false); }
    };

    useEffect(() => { fetchServices(); }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (form.id) {
                await updateDoc(doc(db, "services", form.id), {
                    title: form.title, description: form.description, iconName: form.iconName
                });
            } else {
                await addDoc(collection(db, "services"), {
                    title: form.title, description: form.description, iconName: form.iconName
                });
            }
            setIsModalOpen(false);
            fetchServices();
            setForm({ id: "", title: "", description: "", iconName: "" });
        } catch (e) { console.error(e); }
    };

    const handleEdit = (svc: Service) => {
        setForm(svc);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this service?")) return;
        try {
            await deleteDoc(doc(db, "services", id));
            fetchServices();
        } catch (e) { console.error(e); }
    };

    const openNewModal = () => {
        setForm({ id: "", title: "", description: "", iconName: "" });
        setIsModalOpen(true);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Manage Services</h1>
                    <p className="text-neutral-400">Add, edit, or remove services offered by the agency.</p>
                </div>
                <button onClick={openNewModal} className="flex items-center gap-2 bg-accent text-black px-4 py-2 rounded-lg font-bold hover:bg-white transition-colors">
                    <Plus size={20} /> Add Service
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? <p>Loading services...</p> : services.map(svc => (
                    <div key={svc.id} className="glass-card p-6 flex flex-col">
                        <h3 className="text-xl font-bold mb-2 text-white">{svc.title}</h3>
                        <p className="text-neutral-400 text-sm mb-6 flex-1">{svc.description}</p>
                        <div className="flex justify-between items-center border-t border-white/10 pt-4 mt-auto">
                            <span className="text-xs text-neutral-500 font-mono">Icon: {svc.iconName}</span>
                            <div className="flex gap-2">
                                <button onClick={() => handleEdit(svc)} className="p-2 text-accent hover:bg-accent/10 rounded-lg transition-colors"><Edit2 size={18} /></button>
                                <button onClick={() => handleDelete(svc.id)} className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"><Trash2 size={18} /></button>
                            </div>
                        </div>
                    </div>
                ))}
                {services.length === 0 && !loading && <div className="col-span-3 text-center py-10 text-neutral-500">No services found. Click 'Add Service' to create one.</div>}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-[#0a0515] border border-white/10 w-full max-w-md rounded-2xl p-6 relative">
                        <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-neutral-400 hover:text-white"><X size={24} /></button>
                        <h2 className="text-2xl font-bold mb-6">{form.id ? "Edit Service" : "Add Service"}</h2>
                        <form onSubmit={handleSave} className="flex flex-col gap-4">
                            <div>
                                <label className="text-sm text-neutral-400 mb-1 block">Title</label>
                                <input required type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent" />
                            </div>
                            <div>
                                <label className="text-sm text-neutral-400 mb-1 block">Description</label>
                                <textarea required rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent" />
                            </div>
                            <div>
                                <label className="text-sm text-neutral-400 mb-1 block">Icon Name (Lucide React)</label>
                                <input required type="text" value={form.iconName} onChange={e => setForm({ ...form, iconName: e.target.value })} placeholder="e.g. PenTool, MonitorPlay" className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent" />
                            </div>
                            <button type="submit" className="w-full bg-primary hover:bg-primary/80 text-white font-bold py-3 mt-4 rounded-lg transition-colors">Save Service</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
