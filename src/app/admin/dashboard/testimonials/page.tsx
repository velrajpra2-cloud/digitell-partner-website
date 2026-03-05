"use client";
import { useEffect, useState } from "react";
import { collection, query, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Edit2, Trash2, Plus, X, Star } from "lucide-react";

interface Testimonial {
    id: string;
    clientName: string;
    reviewText: string;
    rating: number;
}

export default function TestimonialsAdmin() {
    const [items, setItems] = useState<Testimonial[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form, setForm] = useState<Testimonial>({ id: "", clientName: "", reviewText: "", rating: 5 });

    const fetchItems = async () => {
        try {
            const q = query(collection(db, "testimonials"));
            const snap = await getDocs(q);
            setItems(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Testimonial[]);
        } catch (e) { console.error(e); } finally { setLoading(false); }
    };

    useEffect(() => { fetchItems(); }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (form.id) {
                await updateDoc(doc(db, "testimonials", form.id), {
                    clientName: form.clientName, reviewText: form.reviewText, rating: Number(form.rating)
                });
            } else {
                await addDoc(collection(db, "testimonials"), {
                    clientName: form.clientName, reviewText: form.reviewText, rating: Number(form.rating)
                });
            }
            setIsModalOpen(false);
            fetchItems();
        } catch (e) { console.error(e); }
    };

    const handleEdit = (item: Testimonial) => {
        setForm(item);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this review?")) return;
        try {
            await deleteDoc(doc(db, "testimonials", id));
            fetchItems();
        } catch (e) { console.error(e); }
    };

    const openNewModal = () => {
        setForm({ id: "", clientName: "", reviewText: "", rating: 5 });
        setIsModalOpen(true);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Testimonials Management</h1>
                    <p className="text-neutral-400">Manage client reviews and star ratings.</p>
                </div>
                <button onClick={openNewModal} className="flex items-center gap-2 bg-accent text-black px-4 py-2 rounded-lg font-bold hover:bg-white transition-colors">
                    <Plus size={20} /> Add Review
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                {loading ? <p>Loading testimonials...</p> : items.map(item => (
                    <div key={item.id} className="glass-card p-6 flex flex-col relative text-center items-center">
                        <div className="flex gap-1 text-accent mb-4">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} size={20} fill={i < item.rating ? "currentColor" : "none"} />
                            ))}
                        </div>
                        <p className="text-white italic text-lg mb-6 leading-relaxed flex-1">"{item.reviewText}"</p>
                        <h3 className="text-md font-bold text-neutral-400 mb-4">- {item.clientName}</h3>

                        <div className="absolute top-4 right-4 flex gap-2">
                            <button onClick={() => handleEdit(item)} className="p-2 text-primary hover:bg-primary/20 rounded-lg transition-colors"><Edit2 size={16} /></button>
                            <button onClick={() => handleDelete(item.id)} className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"><Trash2 size={16} /></button>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-[#0a0515] border border-white/10 w-full max-w-md rounded-2xl p-6 relative">
                        <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-neutral-400 hover:text-white"><X size={24} /></button>
                        <h2 className="text-2xl font-bold mb-6">{form.id ? "Edit Review" : "Add Review"}</h2>
                        <form onSubmit={handleSave} className="flex flex-col gap-4">
                            <div>
                                <label className="text-sm text-neutral-400 mb-1 block">Client Name</label>
                                <input required type="text" value={form.clientName} onChange={e => setForm({ ...form, clientName: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent" />
                            </div>
                            <div>
                                <label className="text-sm text-neutral-400 mb-1 block">Review Content</label>
                                <textarea required rows={4} value={form.reviewText} onChange={e => setForm({ ...form, reviewText: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent" />
                            </div>
                            <div>
                                <label className="text-sm text-neutral-400 mb-1 block">Rating (1-5)</label>
                                <input required type="number" min="1" max="5" value={form.rating} onChange={e => setForm({ ...form, rating: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent" />
                            </div>
                            <button type="submit" className="w-full bg-primary hover:bg-primary/80 text-white font-bold py-3 mt-4 rounded-lg transition-colors">Save Testimonial</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
