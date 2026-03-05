import { collection, doc, getDoc, getDocs, query, limit, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Share2, Linkedin, Twitter } from "lucide-react";

export const revalidate = 3600;

// Dynamic Metadata Generator for SEO
export async function generateMetadata({ params }: { params: { id: string } }) {
    try {
        const docSnap = await getDoc(doc(db, "blog", params.id));
        if (docSnap.exists()) {
            const data = docSnap.data();
            return {
                title: data.metaTitle || `${data.title} | Digitell Partner`,
                description: data.metaDescription || "Read our latest insights on branding and web growth.",
                keywords: data.keywords || "branding, agency, digital marketing",
                openGraph: {
                    title: data.metaTitle || data.title,
                    description: data.metaDescription,
                    images: [data.imageUrl],
                    type: "article",
                },
            };
        }
    } catch (error) {
        console.error("Error generating metadata:", error);
    }
    return {
        title: "Blog Post | Digitell Partner",
    };
}

async function getPost(id: string) {
    const docSnap = await getDoc(doc(db, "blog", id));
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as any;
    }
    return null;
}

async function getRelatedPosts(currentId: string) {
    const q = query(collection(db, "blog"), orderBy("createdAt", "desc"), limit(4));
    const snap = await getDocs(q);
    // filter out current post and return 3 elements
    return snap.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as any))
        .filter(post => post.id !== currentId)
        .slice(0, 3);
}

export default async function BlogPost({ params }: { params: { id: string } }) {
    const post = await getPost(params.id);

    if (!post) {
        return (
            <div className="min-h-screen text-white bg-black flex flex-col items-center justify-center">
                <h1 className="text-4xl font-bold text-accent mb-4">404 - Post Not Found</h1>
                <Link href="/blog" className="text-primary hover:underline hover:text-white transition-colors">Return to Blog</Link>
            </div>
        );
    }

    const relatedPosts = await getRelatedPosts(params.id);

    // Use raw URL base for sharing (requires knowing the domain eventually, defaulting to relative proxy)
    const shareText = encodeURIComponent(`Read ${post.title}`);

    return (
        <main className="min-h-screen bg-black pt-32 pb-24 text-white">

            {/* Article Header */}
            <div className="max-w-4xl mx-auto px-6 text-center mb-16">
                <div className="mb-6 flex justify-center text-sm font-semibold tracking-widest text-accent uppercase">
                    Digitell Partner Insights
                </div>
                <h1 className="text-4xl md:text-6xl font-black mb-8 leading-tight drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
                    {post.title}
                </h1>
                <div className="flex justify-center items-center gap-6 text-neutral-400">
                    <span>{post.createdAt ? new Date(post.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : "Recently Published"}</span>
                    <span className="w-1 h-1 rounded-full bg-neutral-600 block"></span>
                    <span>5 min read</span>
                </div>
            </div>

            {/* Cover Image */}
            {post.imageUrl && (
                <div className="max-w-6xl mx-auto px-6 mb-20 relative px-6 md:px-12">
                    <div className="w-full h-80 md:h-[600px] overflow-hidden rounded-[2rem] border border-white/10 shadow-[0_0_50px_rgba(77,20,140,0.3)]">
                        <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
                    </div>
                </div>
            )}

            {/* Article Content */}
            <article className="max-w-3xl mx-auto px-6 text-lg md:text-xl text-neutral-300 leading-relaxed mb-24">
                {/* Render paragraphs preserving newlines safely securely */}
                {post.content.split('\n').map((paragraph: string, i: number) => (
                    <p key={i} className="mb-8">{paragraph}</p>
                ))}

                {/* Share Section */}
                <div className="mt-16 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div>
                        <span className="font-bold text-white text-lg block mb-2">Share this article</span>
                        <p className="text-sm text-neutral-500">Love this insight? Let your network know.</p>
                    </div>
                    <div className="flex gap-4">
                        <a href={`https://wa.me/?text=${shareText}`} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full border border-white/20 glass flex items-center justify-center text-accent hover:bg-white/10 hover:text-white hover:scale-110 transition-all shadow-[0_0_15px_rgba(0,243,255,0.2)]">
                            <Share2 size={20} />
                        </a>
                        <a href={`https://twitter.com/intent/tweet?text=${shareText}`} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full border border-white/20 glass flex items-center justify-center text-[#1DA1F2] hover:bg-white/10 hover:text-white hover:scale-110 transition-all">
                            <Twitter size={20} />
                        </a>
                        <a href={`https://www.linkedin.com/sharing/share-offsite/?url=`} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full border border-white/20 glass flex items-center justify-center text-[#0A66C2] hover:bg-white/10 hover:text-white hover:scale-110 transition-all">
                            <Linkedin size={20} />
                        </a>
                    </div>
                </div>
            </article>

            {/* Related Posts */}
            {relatedPosts.length > 0 && (
                <div className="max-w-7xl mx-auto px-6 pt-24 border-t border-white/5 bg-gradient-glow pb-20">
                    <div className="flex justify-between items-end mb-12">
                        <div>
                            <h3 className="text-3xl font-bold mb-2">Keep <span className="text-gradient">Reading</span></h3>
                            <p className="text-neutral-400">Discover more articles from our team.</p>
                        </div>
                        <Link href="/blog" className="hidden md:flex items-center gap-2 text-accent font-semibold hover:text-white transition-colors">
                            View All <ArrowRight size={20} />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {relatedPosts.map((rel: any) => (
                            <Link key={rel.id} href={`/blog/${rel.id}`} className="group h-full">
                                <div className="glass-card flex flex-col h-full overflow-hidden transition-transform duration-500 hover:-translate-y-2">
                                    <div className="h-48 relative overflow-hidden bg-neutral-900 border-b border-white/10">
                                        <img src={rel.imageUrl || "/api/placeholder/400/300"} alt={rel.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    </div>
                                    <div className="p-6 flex flex-col flex-1">
                                        <h4 className="text-xl font-bold text-white mb-2 line-clamp-2">{rel.title}</h4>
                                        <p className="text-sm text-neutral-400 line-clamp-2">{rel.content}</p>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

        </main>
    );
}
