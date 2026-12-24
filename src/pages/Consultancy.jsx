import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, MapPin, Lock } from "lucide-react";
import { PageHero, SectionHead, ServiceGrid } from "../components/common/Blocks";
import EnquiryForm from "../components/common/EnquiryForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { CONSULTANCY, OBSTACLES } from "../data/content";

export default function Consultancy() {
  return (
    <div data-testid="consultancy-page">
      <PageHero testid="consultancy-hero" tag="Spa Connect Nepal · Advisory & Operational Excellence" title="Build a Stronger Business." italic="Deliver Better Experiences."
        text="From feasibility and setup to SOPs, audits and leadership systems — we help wellness operations become consistent, profitable and ready to grow."
        image="/img/hero-basalt.jpg" primary={{ to: "/assessment", label: "Assess Your Business Needs" }} secondary={{ to: "#book", label: "Book a Consultation" }}
        badge={{ eyebrow: "Standard of excellence", text: "Operational audits · Custom SOPs · Performance reviews" }} />
      <div className="container-x -mt-6 flex flex-wrap gap-6 pb-4 text-xs text-brand-sub">
        <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" />Independent advisory</span>
        <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />Nepal & Himalayan spa specialists</span>
        <span className="flex items-center gap-1.5"><Lock className="h-4 w-4" />Strict confidentiality</span>
      </div>

      <section className="bg-brand-sand/60 py-24">
        <div className="container-x">
          <SectionHead eyebrow="Systemic diagnostic" title="Every business has unique obstacles." italic="Where is your friction today?">
            <Link to="/assessment" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-primary" data-testid="consultancy-diagnostic-link">Take the diagnostic <ArrowRight className="h-4 w-4" /></Link>
          </SectionHead>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {OBSTACLES.map((o) => (
              <a key={o.title} href="#book" className="card-soft card-soft-hover flex flex-col p-7">
                <h3 className="text-2xl">{o.title}</h3>
                <p className="mt-3 flex-1 text-sm text-brand-sub">{o.text}</p>
                <div className="mt-6 flex items-center justify-between border-t border-brand-line pt-4 text-xs font-bold text-brand-primary">{o.cta}<ArrowRight className="h-4 w-4" /></div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-24">
        <SectionHead eyebrow="End-to-end advisory" title="Our consultancy services." text="Pick a single engagement or combine services into an advisory programme." />
        <div className="mt-12"><ServiceGrid items={CONSULTANCY} testid="consultancy-service" /></div>
      </section>

      <section id="book" className="scroll-mt-24 bg-white py-24" data-testid="consultancy-book">
        <div className="container-x grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <div className="eyebrow">Start the conversation</div>
            <h2 className="h-section mt-3">Book a consultation or send a business enquiry.</h2>
            <p className="lead-text mt-5">Tell us about your business and what you want to improve. An advisor will review it and contact you to arrange a first conversation.</p>
            <ol className="mt-10 space-y-5">
              {["We review your enquiry within 1–2 business days.", "A short discovery call to understand your goals.", "A proposed scope and next steps — no obligation."].map((s, i) => (
                <li key={s} className="flex gap-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-primary font-serif text-white">{i + 1}</span><span className="pt-1 text-sm">{s}</span></li>
              ))}
            </ol>
          </div>
          <div className="card-soft p-6 sm:p-10">
            <Tabs defaultValue="consultation">
              <TabsList className="mb-8 grid w-full grid-cols-2">
                <TabsTrigger value="consultation" data-testid="tab-consultation">Book consultation</TabsTrigger>
                <TabsTrigger value="enquiry" data-testid="tab-enquiry">Business enquiry</TabsTrigger>
              </TabsList>
              <TabsContent value="consultation">
                <EnquiryForm source="consultation" testid="consult" submitLabel="Request Consultation"
                  services={CONSULTANCY.map((c) => c.title)}
                  extra={[{ name: "preferred_date", label: "Preferred date", type: "date" }, { name: "meeting_mode", label: "Meeting format", options: ["In person (Kathmandu)", "Video call", "Phone call"] }]} />
              </TabsContent>
              <TabsContent value="enquiry">
                <EnquiryForm source="contact" testid="business-enquiry" submitLabel="Send Enquiry" services={CONSULTANCY.map((c) => c.title)}
                  extra={[{ name: "business_type", label: "Business type", options: ["Spa & wellness centre", "Salon & beauty clinic", "Ayurveda clinic", "Hotel / resort spa", "Training institute", "Other"] }]} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>
    </div>
  );
}
