import { PageHero, SectionHead } from "../components/common/Blocks";
import EnquiryForm from "../components/common/EnquiryForm";
import { LUXURY } from "../data/content";

export default function LuxuryAdvisory() {
  return (
    <div data-testid="luxury-page">
      <PageHero testid="luxury-hero" tag="Luxury advisory · Resorts, hotels & premium spas" title="Crafting Spa Experiences" italic="Worthy of Their Setting."
        text="For spa owners, wellness resorts, luxury hotels and hospitality operators who want a spa that is distinctive, consistently excellent and commercially sound."
        image="/img/spa-terrace.jpg" primary={{ to: "#enquire", label: "Request a Private Consultation" }} secondary={{ to: "/assessment", label: "Assess Your Spa" }}
        badge={{ eyebrow: "Concept to opening", text: "Positioning, guest journey, standards and revenue strategy." }} />

      <section className="bg-brand-dark py-24 text-white">
        <div className="container-x">
          <div className="max-w-2xl">
            <div className="eyebrow !text-brand-accent">Advisory services</div>
            <h2 className="mt-3 font-serif text-4xl leading-tight">Eight disciplines of luxury spa advisory.</h2>
          </div>
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {LUXURY.map((s, i) => (
              <div key={s.title} className="group bg-brand-dark p-8 transition-colors hover:bg-[#0b4441]" data-testid={`luxury-service-${i}`}>
                <div className="flex items-center justify-between"><s.icon className="h-6 w-6 text-brand-accent" /><span className="font-serif text-sm text-white/40">0{i + 1}</span></div>
                <h3 className="mt-8 text-2xl leading-tight">{s.title}</h3>
                <p className="mt-3 text-sm text-white/65">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x grid gap-14 py-24 lg:grid-cols-2">
        <div>
          <SectionHead eyebrow="Our approach" title="Quiet expertise," italic="detailed delivery." />
          <div className="mt-10 space-y-8">
            {[["Discover", "Site visit, guest profile, competitive set and owner objectives."], ["Define", "Concept, positioning, service portfolio and financial model."], ["Design", "Guest journey, standards, staffing and operational systems."], ["Deliver", "Pre-opening plan, training, soft launch and post-opening review."]].map(([t, d], i) => (
              <div key={t} className="flex gap-6 border-b border-brand-line pb-6"><span className="font-serif text-4xl text-brand-bronze">0{i + 1}</span><div><h3 className="text-2xl">{t}</h3><p className="mt-1 text-sm text-brand-sub">{d}</p></div></div>
            ))}
          </div>
        </div>
        <div id="enquire" className="scroll-mt-24 rounded-[28px] border border-brand-line bg-white p-6 shadow-[0_30px_60px_-40px_rgba(7,57,55,0.4)] sm:p-10" data-testid="luxury-enquiry">
          <div className="eyebrow">Private enquiry</div>
          <h3 className="mt-2 text-3xl">Request a private consultation</h3>
          <p className="mb-8 mt-2 text-sm text-brand-sub">Shared in confidence. A senior advisor will respond personally.</p>
          <EnquiryForm source="luxury_advisory" testid="luxury" submitLabel="Request Private Consultation" services={LUXURY.map((l) => l.title)}
            extra={[{ name: "property_type", label: "Property type", options: ["Luxury hotel", "Wellness resort", "Standalone premium spa", "Boutique retreat", "Other"] },
              { name: "project_stage", label: "Project stage", options: ["Concept / feasibility", "Under construction", "Pre-opening", "Operating — repositioning"] },
              { name: "treatment_rooms", label: "Number of treatment rooms" }]} />
        </div>
      </section>
    </div>
  );
}
