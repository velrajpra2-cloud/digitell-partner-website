"use client";
import { useEffect, useState } from "react";
import { collection, query, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { Edit2, Trash2, Plus, X, UploadCloud } from "lucide-react";
import Image from "next/image";

interface Project {
    id: string;
    title: string;
    description: string;
    category: string;
    clientName: string;
    imageUrl: string;
}

export default function PortfolioAdmin() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [imageFile, setImageFile] = useState<File | null>(null);

    const [form, setForm] = useState<Project>({ id: "", title: "", description: "", category: "", clientName: "", imageUrl: "" });

    const fetchProjects = async () => {
        try {
            const q = query(collection(db, "portfolio"));
            const snap = await getDocs(q);
            const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Project[];
            setProjects(data);
        } catch (e) { console.error(e); } finally { setLoading(false); }
    };

    useEffect(() => { fetchProjects(); }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        let uploadedUrl = form.imageUrl;

        try {
            // Handle Firebase image upload
            if (imageFile) {
                // Warning: This requires actual Firebase settings
                const storageRef = ref(storage, `portfolio/${imageFile.name}-${Date.now()}`);
                const uploadTask = await uploadBytesResumable(storageRef, imageFile);
                uploadedUrl = await getDownloadURL(uploadTask.ref);
            }

            if (form.id) {
                await updateDoc(doc(db, "portfolio", form.id), {
                    title: form.title, description: form.description, category: form.category, clientName: form.clientName, imageUrl: uploadedUrl
                });
            } else {
                await addDoc(collection(db, "portfolio"), {
                    title: form.title, description: form.description, category: form.category, clientName: form.clientName, imageUrl: uploadedUrl
                });
            }

            setIsModalOpen(false);
            fetchProjects();
            setImageFile(null);
        } catch (e) {
            console.error(e);
            alert("Failed to save project. Make sure Firebase Storage and Firestore rules are configured.");
        }
    };

    const handleEdit = (project: Project) => {
        setForm(project);
        setImageFile(null);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this project from portfolio?")) return;
        try {
            await deleteDoc(doc(db, "portfolio", id));
            fetchProjects();
        } catch (e) { console.error(e); }
    };

    const openNewModal = () => {
        setForm({ id: "", title: "", description: "", category: "", clientName: "", imageUrl: "" });
        setImageFile(null);
        setIsModalOpen(true);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Portfolio Management</h1>
                    <p className="text-neutral-400">Manage case studies and past client work.</p>
                </div>
                <button onClick={openNewModal} className="flex items-center gap-2 bg-accent text-black px-4 py-2 rounded-lg font-bold hover:bg-white transition-colors">
                    <Plus size={20} /> Add Project
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? <p>Loading portfolio...</p> : projects.map(proj => (
                    <div key={proj.id} className="glass-card flex flex-col overflow-hidden">
                        <div className="h-48 bg-neutral-800 relative w-full border-b border-white/10">
                            {proj.imageUrl ? (
                                <img src={proj.imageUrl} alt={proj.title} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-neutral-500">No Image</div>
                            )}
                        </div>
                        <div className="p-6 flex-1 flex flex-col">
                            <span className="text-xs uppercase tracking-wider text-accent mb-2 font-semibold">{proj.category}</span>
                            <h3 className="text-xl font-bold mb-2 text-white">{proj.title}</h3>
                            <p className="text-neutral-400 text-sm mb-4 line-clamp-2 flex-1">{proj.description}</p>
                            <div className="flex justify-between items-center border-t border-white/10 pt-4 mt-auto">
                                <span className="text-sm font-medium text-neutral-300">Client: {proj.clientName}</span>
                                <div className="flex gap-2">
                                    <button onClick={() => handleEdit(proj)} className="p-2 text-primary hover:bg-primary/20 rounded-lg transition-colors"><Edit2 size={16} /></button>
                                    <button onClick={() => handleDelete(proj.id)} className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"><Trash2 size={16} /></button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                {projects.length === 0 && !loading && <div className="col-span-3 text-center py-10 text-neutral-500">No projects found.</div>}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-[#0a0515] border border-white/10 w-full max-w-lg rounded-2xl p-6 relative max-h-[90vh] overflow-y-auto">
                        <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-neutral-400 hover:text-white"><X size={24} /></button>
                        <h2 className="text-2xl font-bold mb-6">{form.id ? "Edit Project" : "Add Project"}</h2>
                        <form onSubmit={handleSave} className="flex flex-col gap-4">
                            <div>
                                <label className="text-sm text-neutral-400 mb-1 block">Project Title</label>
                                <input required type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm text-neutral-400 mb-1 block">Category</label>
                                    <input required type="text" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent" />
                                </div>
                                <div>
                                    <label className="text-sm text-neutral-400 mb-1 block">Client Name</label>
                                    <input required type="text" value={form.clientName} onChange={e => setForm({ ...form, clientName: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent" />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm text-neutral-400 mb-1 block">Description</label>
                                <textarea required rows={4} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent" />
                            </div>
                            <div>
                                <label className="text-sm text-neutral-400 mb-1 block">Upload New Image</label>
                                <div className="border-2 border-dashed border-white/20 rounded-lg p-6 text-center hover:border-accent transition-colors">
                                    <input type="file" id="imageUpload" accept="image/*" className="hidden" onChange={(e) => { if (e.target.files && e.target.files[0]) setImageFile(e.target.files[0]) }} />
                                    <label htmlFor="imageUpload" className="cursor-pointer flex flex-col items-center justify-center">
                                        <UploadCloud size={32} className="text-neutral-400 mb-2" />
                                        <span className="text-sm font-medium text-white">{imageFile ? imageFile.name : (form.imageUrl ? "Replace Image" : "Select an image")}</span>
                                    </label>
                                </div>
                            </div>
                            <button type="submit" className="w-full bg-primary hover:bg-primary/80 text-white font-bold py-3 mt-4 rounded-lg transition-colors">
                                Save Portfolio Piece
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
