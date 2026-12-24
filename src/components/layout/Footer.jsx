import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin, MessageCircle, Mail } from "lucide-react";
import { CONTACT } from "../../data/content";

const cols = [
  { title: "Quick Links", links: [["Digital Marketing", "/digital-marketing"], ["Business Consultancy", "/consultancy"], ["Spa Academy", "/training"], ["Business Assessment", "/assessment"], ["Industry Insights", "/insights"]] },
  { title: "Growth Solutions", links: [["Luxury Advisory", "/luxury-advisory"], ["HR & Workforce", "/hr-workforce"], ["Careers & Jobs", "/hr-workforce#jobs"], ["Spa Store", "/shop"], ["Build Your Marketing Plan", "/digital-marketing/build"]] },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-brand-dark text-white/80" data-testid="site-footer">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <div className="inline-block rounded-xl bg-white px-4 py-3"><img src="/img/logo-tight.png" alt="Spa Connect Nepal" className="h-9" /></div>
          <p className="mt-6 max-w-sm text-sm leading-relaxed">
            Your integrated business partner for spa, salon and wellness growth — strategy, marketing, people, training and technology under one roof.
          </p>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-[11px] text-brand-mint">
            <span className="h-1.5 w-1.5 rounded-full bg-[#90d3c4]" /> Kathmandu • Pokhara • Lumbini
          </span>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h4 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-white">{c.title}</h4>
            <ul className="mt-5 space-y-3 text-sm">
              {c.links.map(([l, to]) => <li key={l}><Link to={to} className="transition-colors hover:text-white">{l}</Link></li>)}
            </ul>
          </div>
        ))}
        <div>
          <h4 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-white">Headquarters & Contact</h4>
          <ul className="mt-5 space-y-3 text-sm">
            <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />{CONTACT.address}</li>
            <li className="flex gap-2"><MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />WhatsApp: {CONTACT.whatsapp}</li>
            <li className="flex gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />{CONTACT.email}</li>
          </ul>
          <Link to="/consultancy#book" data-testid="footer-schedule-consultation" className="mt-6 inline-flex items-center gap-1 border-b border-white/40 pb-0.5 text-sm font-semibold text-white hover:border-white">
            Schedule Advisory Consultation <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
      <div className="container-x flex flex-col gap-3 border-t border-white/10 py-6 text-xs text-white/60 md:flex-row md:items-center md:justify-between">
        <span>© {new Date().getFullYear()} Spa Connect Nepal. All rights reserved.</span>
        <div className="flex gap-6"><Link to="/contact">Privacy Policy</Link><Link to="/contact">Terms</Link></div>
      </div>
    </footer>
  );
}
