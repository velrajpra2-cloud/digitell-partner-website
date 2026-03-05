"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import ThreeCanvas from "@/components/ThreeCanvas";
import { ArrowRight, ChevronRight, Phone, Star } from "lucide-react";
import * as LucideIcons from "lucide-react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { collection, query, getDocs, doc, getDoc, addDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

// Dynamic Icon Component
const DynamicIcon = ({ name, size = 24 }: { name: string; size?: number }) => {
  const IconComponent = (LucideIcons as any)[name] || LucideIcons.HelpCircle;
  return <IconComponent size={size} />;
};

const workflow = [
  { step: "01", title: "Discover", desc: "We analyze your brand, audience, and goals." },
  { step: "02", title: "Strategy", desc: "Crafting a tailored roadmap for your digital success." },
  { step: "03", title: "Create", desc: "Designing and developing stunning digital assets." },
  { step: "04", title: "Grow", desc: "Executing campaigns that drive revenue and growth." },
];

const pricingPlans = [
  {
    name: "Starter Plan",
    price: "Custom",
    desc: "Perfect for new businesses looking to establish a digital presence.",
    features: ["Basic Brand Identity", "Social Media Setup (2 Platforms)", "Website Wireframing", "Monthly Strategy Call"],
    popular: false
  },
  {
    name: "Growth Plan",
    price: "Custom",
    desc: "For growing brands needing comprehensive marketing and scaling.",
    features: ["Full Brand Guidelines", "Social Media Management (4 Platforms)", "Custom Website Development", "SEO Optimization", "Bi-weekly Strategy Call"],
    popular: true
  },
  {
    name: "Premium Plan",
    price: "Custom",
    desc: "An all-in-one elite digital agency experience for market leaders.",
    features: ["Brand Overhaul & PR", "Omnichannel Marketing Strategy", "Premium E-commerce/Web App", "Paid Ads Management (Meta & Google)", "Dedicated Account Manager"],
    popular: false
  }
];

export default function Home() {
  const [config, setConfig] = useState<any>({
    heroHeadline: "We Build Brands That Grow Online",
    heroSubtext: "A premium branding & digital marketing agency dedicated to empowering startups and businesses with powerful online presence.",
    cta1: "Start Your Project",
    cta2: "View Our Work",
    aboutTitle: "We Are Digitell Partner",
    aboutDescription: "We specialize in driving growth, crafting memorable identities, and designing beautiful user experiences."
  });

  const [services, setServices] = useState<any[]>([]);
  const [portfolio, setPortfolio] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [auditForm, setAuditForm] = useState({ name: "", businessName: "", contact: "" });
  const [auditSubmitting, setAuditSubmitting] = useState(false);
  const [auditSubmitted, setAuditSubmitted] = useState(false);

  // Carousels setup
  const [portfolioRef] = useEmblaCarousel({ align: "start", loop: true }, [Autoplay({ delay: 4000, stopOnInteraction: false })]);
  const [testimonialsRef] = useEmblaCarousel({ align: "center", loop: true }, [Autoplay({ delay: 5000, stopOnInteraction: false })]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch Homepage Config
        const confSnap = await getDoc(doc(db, "site_config", "homepage"));
        if (confSnap.exists()) setConfig(confSnap.data());

        // Fetch Services
        const svcSnap = await getDocs(query(collection(db, "services")));
        setServices(svcSnap.docs.map(d => ({ id: d.id, ...d.data() })));

        // Fetch Portfolio
        const portSnap = await getDocs(query(collection(db, "portfolio")));
        setPortfolio(portSnap.docs.map(d => ({ id: d.id, ...d.data() })));

        // Fetch Testimonials
        const testSnap = await getDocs(query(collection(db, "testimonials")));
        setTestimonials(testSnap.docs.map(d => ({ id: d.id, ...d.data() })));

      } catch (error) {
        console.error("Error fetching Firestore data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addDoc(collection(db, "contacts"), {
        name: form.name, email: form.email, message: form.message, createdAt: new Date().toISOString()
      });
      setSubmitted(true);
      setForm({ name: "", email: "", message: "" });
    } catch (e) {
      alert("Error submitting form. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAuditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuditSubmitting(true);
    try {
      await addDoc(collection(db, "brand_audits"), {
        name: auditForm.name, businessName: auditForm.businessName, contact: auditForm.contact, createdAt: new Date().toISOString()
      });
      setAuditSubmitted(true);
      setAuditForm({ name: "", businessName: "", contact: "" });
    } catch (e) {
      alert("Error submitting audit request. Please try again.");
    } finally {
      setAuditSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-black">
      <div className="w-16 h-16 border-4 border-white/10 border-t-accent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <main className="relative w-full min-h-screen">
      <ThreeCanvas />

      {/* Hero Section */}
      <section className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 text-center pt-20">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: "easeOut" }} className="max-w-4xl pt-10">
          <div className="inline-block px-4 py-2 mb-6 text-sm font-semibold tracking-wider uppercase border rounded-full text-accent border-accent/30 bg-accent/10 glass">
            Digitell Partner Agency
          </div>
          <h1 className="mb-6 text-5xl font-extrabold tracking-tight md:text-7xl lg:text-7xl drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
            {config.heroHeadline || "We Build Brands That Grow Online"}
          </h1>
          <p className="max-w-2xl mx-auto mb-10 text-lg md:text-xl text-neutral-300">
            {config.heroSubtext}
          </p>
          <div className="flex flex-col gap-4 sm:flex-row justify-center items-center">
            <Link href="#contact" className="flex items-center gap-2 px-8 py-4 font-bold text-black transition-all rounded-full bg-accent hover:scale-105 hover:shadow-[0_0_20px_rgba(0,243,255,0.4)]">
              {config.cta1} <ArrowRight size={20} />
            </Link>
            <Link href="#portfolio" className="px-8 py-4 font-bold text-white transition-all border rounded-full border-white/20 glass hover:bg-white/10">
              {config.cta2}
            </Link>
          </div>
        </motion.div>
      </section>

      {/* About Section */}
      <section id="about" className="relative z-10 py-24 px-6 max-w-5xl mx-auto text-center">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }} viewport={{ once: true }} className="glass-card p-10 md:p-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 text-gradient">{config.aboutTitle}</h2>
          <p className="text-xl leading-relaxed text-neutral-300 max-w-3xl mx-auto">
            {config.aboutDescription}
          </p>
        </motion.div>
      </section>

      {/* Services Section */}
      <section id="services" className="relative z-10 py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Our <span className="text-gradient">Premium Services</span></h2>
          <p className="text-neutral-400 max-w-2xl mx-auto">Everything you need to dominate the digital landscape, crafted with precision.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((svc: any, i: number) => (
            <motion.div key={svc.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1, duration: 0.6 }} viewport={{ once: true }} className="glass-card p-8 group hover:-translate-y-2 transition-transform duration-300">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-6 text-accent group-hover:scale-110 group-hover:bg-primary/40 transition-all duration-300">
                <DynamicIcon name={svc.iconName} size={32} />
              </div>
              <h3 className="text-2xl font-bold mb-3">{svc.title}</h3>
              <p className="text-neutral-400">{svc.description}</p>
            </motion.div>
          ))}
          {services.length === 0 && <p className="col-span-3 text-center text-neutral-500">No services found. Add them via admin.</p>}
        </div>
      </section>

      {/* Portfolio Section */}
      <section id="portfolio" className="relative z-10 py-24 bg-gradient-glow border-y border-white/5 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 mb-16 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Featured <span className="text-gradient">Projects</span></h2>
          <p className="text-neutral-400 max-w-2xl mx-auto">A showcase of our recent high-end digital agency work.</p>
        </div>

        {portfolio.length > 0 ? (
          <div className="embla w-full max-w-[1400px] mx-auto px-6" ref={portfolioRef}>
            <div className="embla__container flex">
              {portfolio.map((proj: any) => (
                <div key={proj.id} className="embla__slide flex-[0_0_100%] sm:flex-[0_0_80%] md:flex-[0_0_45%] lg:flex-[0_0_35%] pl-6">
                  <div className="glass-card overflow-hidden group h-full">
                    <div className="relative h-64 overflow-hidden">
                      <img src={proj.imageUrl || "/api/placeholder/400/300"} alt={proj.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0515] to-transparent opacity-80" />
                      <div className="absolute bottom-4 left-6">
                        <span className="text-xs font-bold uppercase tracking-widest text-accent bg-black/50 px-3 py-1 rounded-full backdrop-blur-md">{proj.category}</span>
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold mb-2 text-white">{proj.title}</h3>
                      <p className="text-neutral-400 text-sm mb-4 line-clamp-2">{proj.description}</p>
                      <p className="text-sm font-medium text-neutral-500 border-t border-white/10 pt-4">Client: <span className="text-white">{proj.clientName}</span></p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-center text-neutral-500">No portfolio projects found. Add them via admin.</p>
        )}
      </section>

      {/* Process Section */}
      <section className="relative z-10 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Our <span className="text-gradient">Workflow</span></h2>
            <p className="text-neutral-400 max-w-2xl mx-auto">A seamless 4-step process designed to elevate your brand.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {workflow.map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1, duration: 0.6 }} viewport={{ once: true }} className="relative p-6">
                <div className="text-6xl font-extrabold text-white/5 absolute top-0 left-0 -z-10">{item.step}</div>
                <h3 className="text-2xl font-bold mb-2 text-accent mt-4">{item.title}</h3>
                <p className="text-neutral-400">{item.desc}</p>
                {i !== workflow.length - 1 && <div className="hidden md:block absolute top-1/2 -right-4 text-white/20"><ChevronRight size={32} /></div>}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="relative z-10 py-24 bg-gradient-glow border-y border-white/5 overflow-hidden">
        <div className="max-w-4xl mx-auto px-6 mb-16 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Client <span className="text-gradient">Testimonials</span></h2>
          <p className="text-neutral-400">See what our clients say about partnering with us.</p>
        </div>

        {testimonials.length > 0 ? (
          <div className="embla w-full max-w-4xl mx-auto px-6 cursor-grab active:cursor-grabbing" ref={testimonialsRef}>
            <div className="embla__container flex">
              {testimonials.map((test: any) => (
                <div key={test.id} className="embla__slide flex-[0_0_100%] md:flex-[0_0_80%] px-4">
                  <div className="glass-card p-10 md:p-14 text-center items-center flex flex-col justify-center min-h-[300px]">
                    <div className="flex justify-center gap-1 text-accent mb-6">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={24} fill={i < test.rating ? "currentColor" : "none"} />
                      ))}
                    </div>
                    <p className="text-xl md:text-3xl font-medium text-white italic mb-10 leading-relaxed">"{test.reviewText}"</p>
                    <h3 className="text-lg font-bold text-neutral-300 tracking-wide uppercase">{test.clientName}</h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-center text-neutral-500">No testimonials found. Add them via admin.</p>
        )}
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="relative z-10 py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Investment <span className="text-gradient">Packages</span></h2>
          <p className="text-neutral-400 max-w-2xl mx-auto">Choose the right trajectory for your brand's growth.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {pricingPlans.map((plan, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1, duration: 0.6 }} viewport={{ once: true }}
              className={`glass-card p-8 flex flex-col relative ${plan.popular ? 'border-accent shadow-[0_0_30px_rgba(0,243,255,0.15)] transform md:-translate-y-4' : ''}`}>
              {plan.popular && <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-accent text-black font-bold uppercase tracking-wider text-xs px-4 py-1 rounded-full">Most Popular</div>}
              <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
              <p className="text-neutral-400 mb-6 flex-1">{plan.desc}</p>
              <ul className="space-y-4 mb-8">
                {plan.features.map((feat, j) => (
                  <li key={j} className="flex items-start gap-3 text-neutral-300">
                    <Star size={18} className="text-primary mt-1 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <Link href="#contact" className={`w-full py-4 text-center rounded-lg font-bold transition-all duration-300 ${plan.popular ? 'bg-accent text-black hover:bg-white hover:shadow-[0_0_20px_rgba(255,255,255,0.4)]' : 'border border-white/20 glass hover:bg-white/10 text-white'}`}>
                Start Your Project
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Free Brand Audit Section */}
      <section className="relative z-10 py-24 bg-gradient-glow border-y border-white/5">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }} viewport={{ once: true }}>
            <div className="inline-block px-4 py-1 mb-4 text-xs font-bold tracking-wider uppercase border rounded-full text-accent border-accent/30 bg-accent/10 glass">Limited Time Offer</div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Get Your <span className="text-gradient">Free Brand Audit</span></h2>
            <p className="text-neutral-300 text-lg mb-6 leading-relaxed">
              Wondering why your website isn't converting or how to improve your social media presence? Let our experts analyze your digital footprint and provide actionable growth steps—completely free.
            </p>
            <ul className="space-y-3 text-neutral-400 mb-8">
              <li className="flex items-center gap-3"><ArrowRight size={18} className="text-primary" /> SEO & Website Performance Check</li>
              <li className="flex items-center gap-3"><ArrowRight size={18} className="text-primary" /> Social Media Consistency Analysis</li>
              <li className="flex items-center gap-3"><ArrowRight size={18} className="text-primary" /> Competitor Benchmarking</li>
            </ul>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }} viewport={{ once: true }} className="glass-card p-8">
            <h3 className="text-2xl font-bold mb-6 text-white text-center">Claim Your Audit</h3>
            {auditSubmitted ? (
              <div className="bg-primary/20 border border-primary text-white p-6 rounded-xl text-center">
                <h4 className="text-xl font-bold mb-2">Request Received!</h4>
                <p className="text-sm">We'll review your details and contact you within 24 hours with your audit.</p>
              </div>
            ) : (
              <form onSubmit={handleAuditSubmit} className="flex flex-col gap-4">
                <input required type="text" value={auditForm.name} onChange={e => setAuditForm({ ...auditForm, name: e.target.value })} placeholder="Your Full Name" className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent transition-colors" />
                <input required type="text" value={auditForm.businessName} onChange={e => setAuditForm({ ...auditForm, businessName: e.target.value })} placeholder="Business Name or Website URL" className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent transition-colors" />
                <input required type="text" value={auditForm.contact} onChange={e => setAuditForm({ ...auditForm, contact: e.target.value })} placeholder="Email Address or WhatsApp Number" className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-accent transition-colors" />
                <button type="submit" disabled={auditSubmitting} className={`w-full py-4 mt-2 rounded-lg bg-accent text-black font-extrabold transition-all duration-300 ${auditSubmitting ? "opacity-50" : "hover:bg-white hover:shadow-[0_0_20px_rgba(255,255,255,0.4)]"}`}>
                  {auditSubmitting ? "Submitting..." : "Get Your Free Brand Audit"}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="relative z-10 py-24 px-6 max-w-4xl mx-auto">
        <div className="glass-card p-8 md:p-12 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Let's Build Your <span className="text-gradient">Brand Together</span></h2>
          <p className="text-neutral-400 mb-8 max-w-lg mx-auto">
            Ready to take your business to the next level? Get in touch with us today.
          </p>
          {submitted ? (
            <div className="bg-primary/20 border border-primary text-white p-6 rounded-xl">
              <h3 className="text-2xl font-bold mb-2">Message Sent!</h3>
              <p>Thank you for reaching out. Our team will contact you shortly.</p>
              <button onClick={() => setSubmitted(false)} className="mt-4 text-accent hover:underline text-sm uppercase tracking-wide">Send another message</button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="flex flex-col gap-4 text-left max-w-md mx-auto">
              <input required type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your Name" className="w-full bg-black/50 border border-white/10 rounded-lg p-4 text-white focus:outline-none focus:border-accent transition-colors" />
              <input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="Email Address" className="w-full bg-black/50 border border-white/10 rounded-lg p-4 text-white focus:outline-none focus:border-accent transition-colors" />
              <textarea required rows={4} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="Tell us about your project..." className="w-full bg-black/50 border border-white/10 rounded-lg p-4 text-white focus:outline-none focus:border-accent transition-colors"></textarea>
              <button type="submit" disabled={submitting} className={`w-full py-4 rounded-lg bg-primary font-bold text-white transition-all duration-300 ${submitting ? "opacity-50" : "hover:bg-accent hover:text-black hover:shadow-[0_0_20px_rgba(0,243,255,0.4)]"}`}>
                {submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
          <div className="mt-8 flex justify-center items-center gap-4 text-neutral-400">
            <Phone size={18} />
            <span>Chennai, India</span>
          </div>
        </div>
      </section>

      {/* Floating WhatsApp Button */}
      <a href="https://wa.me/910000000000" target="_blank" rel="noopener noreferrer" className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-[0_4px_14px_rgba(37,211,102,0.4)] hover:scale-110 transition-transform flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" /></svg>
      </a>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 text-center text-neutral-500 text-sm">
        <p>© {new Date().getFullYear()} Digitell Partner. All rights reserved.</p>
      </footer>
    </main>
  );
}
