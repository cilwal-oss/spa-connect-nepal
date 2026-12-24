import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";

export function SectionHead({ eyebrow, title, italic, text, align = "left", children }) {
  return (
    <div className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${align === "center" ? "text-center md:flex-col md:items-center" : ""}`}>
      <div className={align === "center" ? "mx-auto max-w-2xl" : "max-w-2xl"}>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2 className="h-section mt-3">{title}{italic && <> <em className="font-normal italic text-brand-primary/80">{italic}</em></>}</h2>
        {text && <p className="lead-text mt-4">{text}</p>}
      </div>
      {children}
    </div>
  );
}

export function PageHero({ tag, title, italic, text, image, primary, secondary, badge, testid = "page-hero" }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-sand/70 to-brand-cream" data-testid={testid}>
      <div className="container-x grid items-center gap-12 py-16 lg:grid-cols-[1.05fr_1fr] lg:py-24">
        <div className="animate-fade-up">
          {tag && <span className="pill-tag"><span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />{tag}</span>}
          <h1 className="h-display mt-6">{title}{italic && <><br /><em className="font-normal italic text-brand-primary">{italic}</em></>}</h1>
          {text && <p className="lead-text mt-6 max-w-xl">{text}</p>}
          <div className="mt-9 flex flex-wrap gap-3">
            {primary && <Link to={primary.to} className="btn-primary" data-testid={`${testid}-primary`}>{primary.label} <ArrowRight className="h-4 w-4" /></Link>}
            {secondary && <Link to={secondary.to} className="btn-ghost" data-testid={`${testid}-secondary`}>{secondary.label}</Link>}
          </div>
        </div>
        {image && (
          <div className="relative animate-fade-up [animation-delay:150ms]">
            <div className="overflow-hidden rounded-[28px] shadow-[0_40px_80px_-40px_rgba(7,57,55,0.55)]">
              <img src={image} alt="" className="aspect-[4/3.4] w-full object-cover" />
            </div>
            {badge && (
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-brand-dark/90 p-5 text-white backdrop-blur-md sm:right-auto sm:max-w-xs">
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-accent">{badge.eyebrow}</div>
                <div className="mt-1 font-serif text-lg leading-snug">{badge.text}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export function ServiceGrid({ items, testid = "service" }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((s, i) => (
        <div key={s.title} className="card-soft card-soft-hover flex flex-col p-7" data-testid={`${testid}-card-${i}`}>
          <div className="flex items-center justify-between">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-mint text-brand-primary">{s.icon ? <s.icon className="h-5 w-5" /> : String(i + 1).padStart(2, "0")}</span>
            <span className="font-serif text-sm text-brand-sub">{String(i + 1).padStart(2, "0")}</span>
          </div>
          <h3 className="mt-6 text-[22px] leading-tight">{s.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-brand-sub">{s.text}</p>
          {s.points && (
            <ul className="mt-5 space-y-2 border-t border-brand-line pt-5 text-[13px] text-brand-ink/80">
              {s.points.map((p) => <li key={p} className="flex gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-primary" />{p}</li>)}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

export function CtaBand({ title, text, to = "/contact", label = "Book a Consultation", testid = "cta-band" }) {
  return (
    <section className="container-x py-20" data-testid={testid}>
      <div className="grain relative overflow-hidden rounded-[32px] bg-brand-dark px-8 py-14 text-white sm:px-14">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#23695c]/40 blur-3xl" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl leading-tight sm:text-4xl">{title}</h2>
            {text && <p className="mt-4 text-sm text-white/70 md:text-base">{text}</p>}
          </div>
          <Link to={to} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-brand-dark transition-colors hover:bg-brand-mint" data-testid={`${testid}-button`}>
            {label} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
