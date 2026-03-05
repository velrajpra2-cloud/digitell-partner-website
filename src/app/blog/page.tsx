import Link from "next/link";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ArrowRight, Calendar } from "lucide-react";

export const metadata = {
    title: "Blog & Insights | Digitell Partner",
    description: "Read the latest insights, strategies, and news on branding, digital marketing, and business growth from Digitell Partner.",
};

// Revalidate this page every 1 hour to keep it fresh without rebuilding constantly
export const revalidate = 3600;

async function getPosts() {
    try {
        const q = query(collection(db, "blog"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error("Error fetching blog posts:", error);
        return [];
    }
}

export default async function BlogCatalog() {
    const posts = await getPosts();

    return (
        <main className="min-h-screen bg-black pt-32 pb-24 px-6">
            <div className="max-w-7xl mx-auto">

                <div className="text-center mb-20">
                    <h1 className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight">
                        Our <span className="text-gradient">Insights</span>
                    </h1>
                    <p className="text-xl text-neutral-400 max-w-2xl mx-auto">
                        Actionable strategies, deep dives, and the latest trends in branding and digital marketing.
                    </p>
                </div>

                {posts.length === 0 ? (
                    <div className="text-center text-neutral-500 py-20">
                        <p>No articles published yet. Check back soon!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {posts.map((post: any) => (
                            <Link key={post.id} href={`/blog/${post.id}`} className="group h-full">
                                <div className="glass-card flex flex-col h-full overflow-hidden transition-transform duration-500 hover:-translate-y-2 hover:shadow-[0_10px_40px_rgba(0,243,255,0.15)]">
                                    <div className="h-56 relative overflow-hidden bg-neutral-900 border-b border-white/10">
                                        <img
                                            src={post.imageUrl || "/api/placeholder/600/400"}
                                            alt={post.title}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                    </div>
                                    <div className="p-8 flex flex-col flex-1">
                                        <div className="flex items-center gap-2 text-accent text-sm font-medium mb-4">
                                            <Calendar size={16} />
                                            {post.createdAt ? new Date(post.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : "Recently Published"}
                                        </div>
                                        <h2 className="text-2xl font-bold text-white mb-4 line-clamp-2 group-hover:text-accent transition-colors">
                                            {post.title}
                                        </h2>
                                        <p className="text-neutral-400 mb-6 line-clamp-3 flex-1">
                                            {post.content}
                                        </p>
                                        <div className="flex items-center gap-2 text-primary font-bold mt-auto group-hover:text-white transition-colors">
                                            Read Article <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
