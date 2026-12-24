import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Leaf, Award, Users2, Lightbulb, Quote, Handshake, CircleDot } from "lucide-react";
import { PILLARS, AUDIENCES, SOLUTIONS } from "../data/content";
import { SectionHead, CtaBand } from "../components/common/Blocks";
import { useFetch } from "../lib/api";

function Hero() {
  return (
    <section className="relative overflow-hidden" data-testid="home-hero">
      <img src="/img/himalayan-basalt.png" alt="Himalayan spa with basalt stones" className="absolute inset-0 h-full w-full object-cover object-[70%_center]" />
      <div className="absolute inset-0 bg-gradient-to-r from-white via-white/85 to-white/0" />
      <div className="container-x relative pb-44 pt-20 sm:pt-28 lg:pb-56">
        <div className="max-w-2xl animate-fade-up">
          <span className="pill-tag"><Leaf className="h-3.5 w-3.5" /> Growing the Wellness Industry</span>
          <h1 className="mt-7 font-serif text-[44px] font-medium leading-[1.05] tracking-[-0.02em] text-brand-ink sm:text-6xl lg:text-[68px]">
            Transforming the Future of Spa &amp; Wellness.
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-brand-ink/75 md:text-lg">
            Connecting businesses, people and opportunities through strategy, technology and professional development.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Link to="/contact" className="btn-primary !px-7 !py-3.5" data-testid="hero-cta-grow">Let's Grow Together <ArrowRight className="h-4 w-4" /></Link>
            <a href="#services" className="group inline-flex items-center gap-2 text-sm font-semibold text-brand-ink" data-testid="hero-cta-services">
              <span className="border-b border-brand-ink/40 pb-0.5">Explore Our Services</span>
              <span className="grid h-7 w-7 place-items-center rounded-full border border-brand-ink/30 transition-transform group-hover:translate-x-1"><ArrowRight className="h-3.5 w-3.5" /></span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function PillarCards() {
  return (
    <div className="container-x relative z-10 -mt-32 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5" data-testid="home-pillars">
      {PILLARS.map((p, i) => (
        <Link key={p.key} to={p.to} data-testid={`pillar-${p.key}`} style={{ animationDelay: `${i * 80}ms` }}
          className="card-soft card-soft-hover group flex animate-fade-up flex-col p-6 last:col-span-2 md:last:col-span-1">
          <span className={`grid h-12 w-12 place-items-center rounded-full text-white ${i % 2 ? "bg-[#3d8b78]" : "bg-brand-primary"}`}><p.icon className="h-5 w-5" /></span>
          <h3 className="mt-6 font-sans text-[17px] font-bold text-brand-ink">{p.title}</h3>
          <p className="text-xs text-brand-sub">{p.sub}</p>
          <span className="mt-6 grid h-7 w-7 place-items-center self-end rounded-full border border-brand-ink/30 transition-colors group-hover:bg-brand-primary group-hover:text-white"><ArrowRight className="h-3.5 w-3.5" /></span>
        </Link>
      ))}
    </div>
  );
}

function ValueBand() {
  const items = [[Award, "Industry Expertise", "You Can Trust"], [Users2, "A Stronger, More Connected", "Spa & Wellness Community"], [Lightbulb, "Innovative Solutions", "for Lasting Growth"]];
  return (
    <section className="mt-16 bg-brand-dark text-white">
      <div className="container-x flex flex-col gap-6 py-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid gap-6 sm:grid-cols-3 lg:flex-1">
          {items.map(([I, t, s]) => (
            <div key={t} className="flex items-center gap-4 sm:border-r sm:border-white/10 last:border-0"><I className="h-7 w-7 text-white/90" /><div><div className="text-sm font-bold">{t}</div><div className="text-xs text-white/60">{s}</div></div></div>
          ))}
        </div>
        <a href="#about" className="inline-flex items-center gap-2 self-start rounded-full border border-white/40 px-5 py-2.5 text-xs font-semibold transition-colors hover:bg-white hover:text-brand-dark lg:self-auto">About Spa Connect Nepal <ArrowRight className="h-3.5 w-3.5" /></a>
      </div>
    </section>
  );
}

function About() {
  const ring = ["Strategy", "Marketing", "People", "Training", "Products", "Technology"];
  return (
    <section id="about" className="container-x grid items-center gap-14 py-24 lg:grid-cols-2" data-testid="home-about">
      <div>
        <div className="eyebrow">Who we are</div>
        <h2 className="h-section mt-3">More than a consultancy — <em className="font-normal italic text-brand-primary">a complete growth partner.</em></h2>
        <p className="lead-text mt-6">Spa Connect Nepal supports the 360-degree growth of spa, salon and wellness businesses. Instead of juggling separate agencies, trainers and recruiters, owners work with one partner that understands the whole business.</p>
        <p className="lead-text mt-4">Our long-term vision is to build a leading wellness industry ecosystem across Nepal, and over time South Asia and international markets.</p>
        <Link to="/assessment" className="btn-primary mt-8" data-testid="about-assessment-cta">Take the free business assessment <ArrowRight className="h-4 w-4" /></Link>
      </div>
      <div className="relative mx-auto aspect-square w-full max-w-[440px]">
        <div className="absolute inset-0 rounded-full border border-dashed border-brand-primary/30" />
        <div className="absolute inset-[18%] grid place-items-center rounded-full bg-brand-dark text-center text-white shadow-2xl">
          <div><div className="font-serif text-6xl">360°</div><div className="mt-1 text-[11px] font-bold uppercase tracking-[0.2em] text-brand-accent">Wellness Business Growth</div></div>
        </div>
        {ring.map((r, i) => {
          const a = (i / ring.length) * 2 * Math.PI - Math.PI / 2;
          return <span key={r} style={{ left: `${50 + 47 * Math.cos(a)}%`, top: `${50 + 47 * Math.sin(a)}%` }} className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-line bg-white px-4 py-2 text-xs font-bold text-brand-primary shadow-sm">{r}</span>;
        })}
      </div>
    </section>
  );
}

function Solutions() {
  return (
    <section id="services" className="bg-brand-sand/60 py-24" data-testid="home-solutions">
      <div className="container-x">
        <SectionHead eyebrow="Our services & business solutions" title="Everything a wellness business needs" italic="to grow." text="Six integrated practice areas, each designed for the realities of spa, salon and hospitality operations." />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SOLUTIONS.map((s, i) => (
            <Link key={s.title} to={s.to} data-testid={`solution-${i}`} className="card-soft card-soft-hover group p-8">
              <div className="flex items-start justify-between"><span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-mint text-brand-primary"><s.icon className="h-5 w-5" /></span><ArrowUpRight className="h-5 w-5 text-brand-sub transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-primary" /></div>
              <h3 className="mt-8 text-2xl">{s.title}</h3>
              <p className="mt-2 text-sm text-brand-sub">{s.text}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Audiences() {
  return (
    <section className="container-x py-24" data-testid="home-audiences">
      <SectionHead eyebrow="Who we serve" title="Built for every stakeholder in wellness." />
      <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-brand-line bg-brand-line sm:grid-cols-2 lg:grid-cols-3">
        {AUDIENCES.map((a) => (
          <div key={a.title} className="bg-white p-8 transition-colors hover:bg-brand-mint/50">
            <a.icon className="h-6 w-6 text-brand-bronze" />
            <h3 className="mt-5 text-xl">{a.title}</h3>
            <p className="mt-2 text-sm text-brand-sub">{a.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function FeaturedCourses() {
  const { data } = useFetch("/courses");
  return (
    <section className="bg-white py-24" data-testid="home-courses">
      <div className="container-x">
        <SectionHead eyebrow="Spa Academy" title="Featured training programmes">
          <Link to="/training" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-primary" data-testid="home-all-courses">View all courses <ArrowRight className="h-4 w-4" /></Link>
        </SectionHead>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {(data || []).slice(0, 3).map((c) => (
            <Link key={c.id} to={`/training/${c.slug}`} className="card-soft card-soft-hover flex flex-col p-7" data-testid={`home-course-${c.slug}`}>
              <span className="self-start rounded-full bg-brand-mint px-3 py-1 text-[11px] font-bold text-brand-mintText">{c.category}</span>
              <h3 className="mt-5 text-2xl leading-tight">{c.title}</h3>
              <p className="mt-3 flex-1 text-sm text-brand-sub">{c.summary}</p>
              <div className="mt-6 flex gap-4 border-t border-brand-line pt-4 text-xs font-semibold text-brand-ink/70"><span>{c.duration}</span><span>•</span><span>{c.format}</span></div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function InsightsPreview() {
  const { data } = useFetch("/articles");
  return (
    <section className="container-x py-24" data-testid="home-insights">
      <SectionHead eyebrow="Industry insights" title="Ideas for running a better wellness business.">
        <Link to="/insights" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-primary">All articles <ArrowRight className="h-4 w-4" /></Link>
      </SectionHead>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {(data || []).slice(0, 3).map((a) => (
          <Link key={a.id} to={`/insights/${a.slug}`} className="group" data-testid={`home-article-${a.slug}`}>
            <div className="overflow-hidden rounded-2xl"><img src={a.image} alt="" className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105" /></div>
            <div className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-bronze">{a.category} · {a.read_time}</div>
            <h3 className="mt-2 text-2xl leading-snug group-hover:text-brand-primary">{a.title}</h3>
          </Link>
        ))}
      </div>
    </section>
  );
}

function WhyUs() {
  const reasons = [
    ["Wellness-only focus", "We work exclusively with spa, salon, wellness and hospitality businesses."],
    ["One integrated partner", "Strategy, marketing, people, training and supplies coordinated together."],
    ["Practical, local insight", "Advice shaped for the realities of operating in Nepal."],
    ["Measurable approach", "Clear diagnostics, action plans and progress reviews."],
  ];
  return (
    <section className="grain relative overflow-hidden bg-brand-dark py-24 text-white" data-testid="home-why">
      <div className="container-x grid gap-14 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <div className="eyebrow !text-brand-accent">Why Spa Connect Nepal</div>
          <h2 className="mt-3 font-serif text-4xl leading-tight">A partner invested in the whole picture.</h2>
          <img src="/img/consulting-session.jpg" alt="Consulting session" className="mt-10 aspect-[16/10] w-full rounded-2xl object-cover opacity-90" />
        </div>
        <div className="grid gap-px self-center overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2">
          {reasons.map(([t, d], i) => (
            <div key={t} className="bg-brand-dark p-8">
              <div className="font-serif text-3xl text-brand-accent">0{i + 1}</div>
              <h3 className="mt-4 font-sans text-lg font-bold">{t}</h3>
              <p className="mt-2 text-sm text-white/65">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stories() {
  return (
    <section className="container-x py-24" data-testid="home-testimonials">
      <SectionHead eyebrow="Testimonials & success stories" title="What our clients say." text="Client stories will appear here. The cards below are placeholders to be replaced with real, approved testimonials." />
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <div key={n} className="card-soft p-8" data-testid={`testimonial-placeholder-${n}`}>
            <Quote className="h-7 w-7 text-brand-accent" />
            <p className="mt-5 font-serif text-xl italic leading-relaxed text-brand-ink/70">[Client testimonial placeholder — add a real quote from a spa, salon or hotel client.]</p>
            <div className="mt-6 border-t border-brand-line pt-4 text-sm"><div className="font-bold">[Client name]</div><div className="text-xs text-brand-sub">[Business, City]</div></div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Partners() {
  return (
    <section className="border-y border-brand-line bg-white py-16" data-testid="home-partners">
      <div className="container-x flex flex-col items-center gap-10 lg:flex-row lg:justify-between">
        <div className="max-w-sm text-center lg:text-left">
          <div className="eyebrow"><Handshake className="h-3.5 w-3.5" /> Strategic partnerships</div>
          <h3 className="mt-3 text-2xl">Partnering with institutes, hotels and suppliers.</h3>
          <Link to="/contact?type=partnership" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-primary" data-testid="partners-become">Become a partner <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid flex-1 grid-cols-2 gap-4 sm:grid-cols-4 lg:max-w-2xl">
          {[1, 2, 3, 4].map((n) => <div key={n} className="grid h-20 place-items-center rounded-xl border border-dashed border-brand-line text-xs font-semibold text-brand-sub"><CircleDot className="mb-1 h-4 w-4" />[Partner logo]</div>)}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div data-testid="home-page">
      <Hero />
      <PillarCards />
      <ValueBand />
      <About />
      <Solutions />
      <Audiences />
      <FeaturedCourses />
      <WhyUs />
      <InsightsPreview />
      <Stories />
      <Partners />
      <CtaBand title="Ready to grow your wellness business?" text="Book a consultation or start with our free business assessment to see where you stand." to="/consultancy#book" label="Book a Consultation" />
    </div>
  );
}
