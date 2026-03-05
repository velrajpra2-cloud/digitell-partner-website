"use client";
import { useEffect, useState } from "react";
import { collection, query, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { Edit2, Trash2, Plus, X, UploadCloud } from "lucide-react";

interface BlogPost {
    id: string;
    title: string;
    content: string;
    metaTitle: string;
    metaDescription: string;
    keywords: string;
    imageUrl: string;
    createdAt: string;
}

export default function BlogAdmin() {
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);

    const [form, setForm] = useState<BlogPost>({
        id: "", title: "", content: "", metaTitle: "", metaDescription: "", keywords: "", imageUrl: "", createdAt: ""
    });

    const fetchPosts = async () => {
        try {
            const q = query(collection(db, "blog"));
            const snap = await getDocs(q);
            setPosts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BlogPost[]);
        } catch (e) { console.error(e); } finally { setLoading(false); }
    };

    useEffect(() => { fetchPosts(); }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        let uploadedUrl = form.imageUrl;

        try {
            if (imageFile) {
                const storageRef = ref(storage, `blog/${imageFile.name}-${Date.now()}`);
                const uploadTask = await uploadBytesResumable(storageRef, imageFile);
                uploadedUrl = await getDownloadURL(uploadTask.ref);
            }

            if (form.id) {
                await updateDoc(doc(db, "blog", form.id), {
                    title: form.title, content: form.content, metaTitle: form.metaTitle, metaDescription: form.metaDescription, keywords: form.keywords, imageUrl: uploadedUrl
                });
            } else {
                await addDoc(collection(db, "blog"), {
                    title: form.title, content: form.content, metaTitle: form.metaTitle, metaDescription: form.metaDescription, keywords: form.keywords, imageUrl: uploadedUrl, createdAt: new Date().toISOString()
                });
            }
            setIsModalOpen(false);
            fetchPosts();
            setImageFile(null);
        } catch (e) { console.error(e); alert("Failed saving. Ensure Firebase Auth & Storage are enabled."); }
    };

    const handleEdit = (post: BlogPost) => {
        setForm(post);
        setImageFile(null);
        setIsModalOpen(true);
    };

    const openNewModal = () => {
        setForm({ id: "", title: "", content: "", metaTitle: "", metaDescription: "", keywords: "", imageUrl: "", createdAt: "" });
        setImageFile(null);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this blog post?")) return;
        try {
            await deleteDoc(doc(db, "blog", id));
            fetchPosts();
        } catch (e) { console.error(e); }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Blog Management</h1>
                    <p className="text-neutral-400">Write educational content to drive SEO and authority.</p>
                </div>
                <button onClick={openNewModal} className="flex items-center gap-2 bg-accent text-black px-4 py-2 rounded-lg font-bold hover:bg-white transition-colors">
                    <Plus size={20} /> Create Post
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {loading ? <p>Loading...</p> : posts.map(post => (
                    <div key={post.id} className="glass-card flex overflow-hidden">
                        {post.imageUrl && (
                            <div className="w-1/3 bg-neutral-800">
                                <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
                            </div>
                        )}
                        <div className={`p-6 flex flex-col justify-center flex-1`}>
                            <h3 className="text-xl font-bold text-white mb-2">{post.title}</h3>
                            <p className="text-neutral-400 text-sm mb-4 line-clamp-2">{post.content}</p>
                            <div className="flex items-center gap-3">
                                <button onClick={() => handleEdit(post)} className="text-accent hover:text-white transition-colors font-medium text-sm">Edit Post</button>
                                <button onClick={() => handleDelete(post.id)} className="text-red-400 hover:text-red-300 transition-colors font-medium text-sm">Delete</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-[#0a0515] border border-white/10 w-full max-w-3xl rounded-2xl p-6 relative max-h-[90vh] overflow-y-auto">
                        <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-neutral-400 hover:text-white"><X size={24} /></button>
                        <h2 className="text-2xl font-bold mb-6">{form.id ? "Edit Post" : "Create Post"}</h2>

                        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="flex flex-col gap-4">
                                <h3 className="font-bold border-b border-white/10 pb-2">Content</h3>
                                <div>
                                    <label className="text-sm text-neutral-400 mb-1 block">Title</label>
                                    <input required type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent" />
                                </div>
                                <div>
                                    <label className="text-sm text-neutral-400 mb-1 block">Blog Content</label>
                                    <textarea required rows={8} value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent" />
                                </div>
                                <div>
                                    <label className="text-sm text-neutral-400 mb-1 block">Featured Image</label>
                                    <input type="file" accept="image/*" onChange={(e) => { if (e.target.files) setImageFile(e.target.files[0]) }} className="w-full text-sm text-neutral-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/80" />
                                </div>
                            </div>

                            <div className="flex flex-col gap-4">
                                <h3 className="font-bold border-b border-white/10 pb-2">SEO Settings</h3>
                                <div>
                                    <label className="text-sm text-neutral-400 mb-1 block">Meta Title</label>
                                    <input type="text" value={form.metaTitle} onChange={e => setForm({ ...form, metaTitle: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent" />
                                </div>
                                <div>
                                    <label className="text-sm text-neutral-400 mb-1 block">Meta Description</label>
                                    <textarea rows={3} value={form.metaDescription} onChange={e => setForm({ ...form, metaDescription: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent" />
                                </div>
                                <div>
                                    <label className="text-sm text-neutral-400 mb-1 block">Target Keywords (comma separated)</label>
                                    <input type="text" value={form.keywords} onChange={e => setForm({ ...form, keywords: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent" />
                                </div>
                            </div>

                            <div className="md:col-span-2">
                                <button type="submit" className="w-full bg-primary hover:bg-primary/80 text-white font-bold py-4 mt-2 rounded-lg transition-colors text-lg">
                                    {form.id ? "Update Blog Post" : "Publish Blog Post"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
