import { Link } from "react-router-dom";
import { ArrowRight, Compass, Palette, Crosshair, Cpu } from "lucide-react";
import { PageHero, SectionHead, ServiceGrid, CtaBand } from "../components/common/Blocks";
import { DIGITAL } from "../data/content";

const PHILOSOPHY = [
  ["01 | Foundation", "Strategy", "Understand the business before marketing it.", Compass],
  ["02 | Sensory", "Creativity", "Build compelling brand experiences and communication.", Palette],
  ["03 | Precision", "Performance", "Reach the right audience and measure results.", Crosshair],
  ["04 | Architecture", "Technology", "Automate engagement and improve business efficiency.", Cpu],
];

export default function DigitalMarketing() {
  return (
    <div data-testid="digital-page">
      <PageHero testid="digital-hero" tag="Growing the wellness industry · Integrated digital partner" title="Your Business Deserves More Than Just Digital Presence."
        text="We help wellness businesses build a stronger digital identity, attract the right customers, increase engagement and turn digital opportunities into measurable growth."
        image="/img/infinity-pool.jpg" primary={{ to: "/digital-marketing/build", label: "Build Your Solution" }} secondary={{ to: "/assessment", label: "Free Digital Assessment" }}
        badge={{ eyebrow: "Integrated approach", text: "Strategy, content, campaigns and reporting under one partner." }} />

      <section className="bg-brand-sand/60 py-24">
        <div className="container-x">
          <SectionHead eyebrow="Our philosophy" title="One integrated partner. Every digital growth solution."
            text="Rather than juggling separate agencies for design, ads and web, Spa Connect Nepal brings strategy, creativity, performance marketing and automation into one continuous engine." />
          <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {PHILOSOPHY.map(([n, t, q, I]) => (
              <div key={t} className="border-t border-brand-ink/15 pt-6">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.16em] text-brand-sub">{n}<I className="h-4 w-4" /></div>
                <h3 className="mt-6 text-2xl">{t}</h3>
                <p className="mt-2 font-serif text-lg italic text-brand-ink/70">"{q}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-24">
        <SectionHead eyebrow="Practice disciplines" title="Comprehensive digital marketing capabilities." text="Ten integrated services crafted for spa, wellness, beauty and premium service businesses.">
          <Link to="/digital-marketing/build" className="btn-primary" data-testid="digital-build-cta">Select your services <ArrowRight className="h-4 w-4" /></Link>
        </SectionHead>
        <div className="mt-12"><ServiceGrid items={DIGITAL} testid="digital-service" /></div>
      </section>

      <CtaBand title="Build a digital marketing plan that fits your business." text="Choose only the services you need and receive a tailored proposal." to="/digital-marketing/build" label="Build Your Digital Solution" testid="digital-cta" />
    </div>
  );
}
