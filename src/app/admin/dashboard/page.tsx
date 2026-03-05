"use client";
import { useEffect, useState } from "react";
import { collection, query, orderBy, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Trash2, AlertCircle } from "lucide-react";

interface Contact {
    id: string;
    name: string;
    email: string;
    message: string;
    createdAt: any;
}

interface AuditRequest {
    id: string;
    name: string;
    businessName: string;
    contact: string;
    createdAt: string;
}

export default function DashboardOverview() {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [auditCount, setAuditCount] = useState<number>(0);
    const [loading, setLoading] = useState(true);

    const fetchContacts = async () => {
        try {
            const q = query(collection(db, "contacts"), orderBy("createdAt", "desc"));
            const querySnapshot = await getDocs(q);
            const data: Contact[] = querySnapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            })) as Contact[];
            setContacts(data);

            const auditQ = query(collection(db, "brand_audits"));
            const auditSnap = await getDocs(auditQ);
            setAuditCount(auditSnap.empty ? 0 : auditSnap.docs.length);
        } catch (error) {
            console.error("Error fetching Dashboard data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContacts();
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this inquiry?")) return;
        try {
            await deleteDoc(doc(db, "contacts", id));
            setContacts(contacts.filter(c => c.id !== id));
        } catch (error) {
            console.error("Error deleting contact:", error);
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold mb-2">Dashboard Overview</h1>
            <p className="text-neutral-400 mb-8">Manage incoming leads and website inquiries.</p>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="glass-card p-6 flex flex-col justify-center">
                    <h3 className="text-neutral-400 font-medium">Total Inquiries</h3>
                    <p className="text-4xl font-extrabold text-white mt-2">{loading ? "-" : contacts.length}</p>
                </div>
                <div className="glass-card p-6 flex flex-col justify-center border-accent border">
                    <h3 className="text-neutral-400 font-medium">Total Brand Audit Requests</h3>
                    <p className="text-4xl font-extrabold text-accent mt-2">{loading ? "-" : auditCount}</p>
                </div>
            </div>

            {/* Leads Table */}
            <div className="glass-card overflow-hidden">
                <div className="p-6 border-b border-white/10 flex justify-between items-center">
                    <h2 className="text-xl font-bold">Recent Leads</h2>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-neutral-400">Loading records...</div>
                ) : contacts.length === 0 ? (
                    <div className="p-10 flex flex-col items-center justify-center text-neutral-400">
                        <AlertCircle size={48} className="mb-4 opacity-50" />
                        <p>No contact submissions found.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-white/5 border-b border-white/10 text-neutral-400 uppercase text-xs tracking-wider">
                                    <th className="p-4 font-medium">Name</th>
                                    <th className="p-4 font-medium">Email</th>
                                    <th className="p-4 font-medium">Message</th>
                                    <th className="p-4 font-medium text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {contacts.map((contact) => (
                                    <tr key={contact.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                        <td className="p-4 font-medium">{contact.name}</td>
                                        <td className="p-4 text-neutral-400">{contact.email}</td>
                                        <td className="p-4 text-neutral-400 max-w-sm overflow-hidden text-ellipsis whitespace-nowrap">
                                            {contact.message}
                                        </td>
                                        <td className="p-4 text-right">
                                            <button
                                                onClick={() => handleDelete(contact.id)}
                                                className="text-red-400 hover:text-red-300 transition-colors p-2 rounded-lg hover:bg-red-400/10"
                                                title="Delete Inquiry"
                                            >
                                                <Trash2 size={18} />
                                            </button>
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
