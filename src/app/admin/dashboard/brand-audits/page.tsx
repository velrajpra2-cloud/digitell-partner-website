"use client";
import { useEffect, useState } from "react";
import { collection, query, orderBy, getDocs, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Trash2, CheckCircle, AlertCircle, Clock } from "lucide-react";

interface AuditRequest {
    id: string;
    name: string;
    businessName: string;
    contact: string;
    createdAt: string;
    status?: "pending" | "contacted";
}

export default function BrandAuditsAdmin() {
    const [audits, setAudits] = useState<AuditRequest[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchAudits = async () => {
        try {
            const q = query(collection(db, "brand_audits"), orderBy("createdAt", "desc"));
            const querySnapshot = await getDocs(q);
            const data: AuditRequest[] = querySnapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            })) as AuditRequest[];
            setAudits(data);
        } catch (error) {
            console.error("Error fetching audits:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAudits();
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this audit request?")) return;
        try {
            await deleteDoc(doc(db, "brand_audits", id));
            setAudits(audits.filter(a => a.id !== id));
        } catch (error) {
            console.error("Error deleting request:", error);
        }
    };

    const markContacted = async (id: string) => {
        try {
            await updateDoc(doc(db, "brand_audits", id), {
                status: "contacted"
            });
            setAudits(audits.map(a => a.id === id ? { ...a, status: "contacted" } : a));
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">Brand Audit Requests</h1>
                <p className="text-neutral-400">View and manage incoming prospects requesting a free brand audit.</p>
            </div>

            <div className="glass-card overflow-hidden">
                <div className="p-6 border-b border-white/10 flex justify-between items-center">
                    <h2 className="text-xl font-bold">Recent Submissions</h2>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-neutral-400">Loading records...</div>
                ) : audits.length === 0 ? (
                    <div className="p-10 flex flex-col items-center justify-center text-neutral-400">
                        <AlertCircle size={48} className="mb-4 opacity-50" />
                        <p>No audit requests found.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-white/5 border-b border-white/10 text-neutral-400 uppercase text-xs tracking-wider">
                                    <th className="p-4 font-medium">Status</th>
                                    <th className="p-4 font-medium">Date</th>
                                    <th className="p-4 font-medium">Lead Name</th>
                                    <th className="p-4 font-medium">Business / URL</th>
                                    <th className="p-4 font-medium">Contact File</th>
                                    <th className="p-4 font-medium text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {audits.map((audit) => (
                                    <tr key={audit.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                        <td className="p-4">
                                            {audit.status === "contacted" ? (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#25D366]/10 text-[#25D366] border border-[#25D366]/20">
                                                    <CheckCircle size={14} /> Contacted
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-accent/10 text-accent border border-accent/20">
                                                    <Clock size={14} /> Pending
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-4 text-sm text-neutral-400 whitespace-nowrap">
                                            {new Date(audit.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="p-4 font-bold text-white whitespace-nowrap">{audit.name}</td>
                                        <td className="p-4 text-neutral-300">{audit.businessName}</td>
                                        <td className="p-4 font-medium text-accent">{audit.contact}</td>
                                        <td className="p-4 text-right whitespace-nowrap">
                                            <div className="flex justify-end gap-2">
                                                {audit.status !== "contacted" && (
                                                    <button
                                                        onClick={() => markContacted(audit.id)}
                                                        className="bg-accent text-black hover:bg-white transition-colors px-3 py-1.5 rounded-lg text-sm font-bold shadow-[0_0_10px_rgba(0,243,255,0.2)]"
                                                    >
                                                        Mark Read
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(audit.id)}
                                                    className="text-red-400 hover:text-red-300 transition-colors p-2 rounded-lg hover:bg-red-400/10"
                                                    title="Delete Request"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
