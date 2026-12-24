import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock, MonitorSmartphone, Handshake, Building } from "lucide-react";
import { PageHero, SectionHead } from "../components/common/Blocks";
import EnquiryForm from "../components/common/EnquiryForm";
import { useFetch } from "../lib/api";
import { TRAINING_AUDIENCES } from "../data/content";

export default function Training() {
  const { data } = useFetch("/courses");
  const [aud, setAud] = useState("");
  const [cat, setCat] = useState("");
  const courses = (data || []).filter((c) => (!aud || c.audience === aud) && (!cat || c.category === cat));
  const cats = [...new Set((data || []).map((c) => c.category))];

  return (
    <div data-testid="training-page">
      <PageHero testid="training-hero" tag="Spa Academy · Collaborative learning" title="Learn Skills." italic="Build Careers."
        text="Professional training in spa therapy, Ayurveda, beauty, management and hospitality — for aspiring professionals, working therapists, managers, owners and institutes."
        image="/img/retreat-misty.jpg" primary={{ to: "#catalogue", label: "Explore Courses" }} secondary={{ to: "#partner", label: "Become a Training Partner" }}
        badge={{ eyebrow: "Practical first", text: "Hands-on learning designed with industry needs in mind." }} />

      <section id="catalogue" className="scroll-mt-24 bg-brand-sand/60 py-24" data-testid="course-catalogue">
        <div className="container-x">
          <SectionHead eyebrow="Course catalogue" title="Explore training programmes." />
          <div className="mt-8 flex flex-wrap gap-2">
            <button onClick={() => setAud("")} className={`rounded-full px-4 py-2 text-xs font-semibold ${!aud ? "bg-brand-primary text-white" : "bg-white"}`} data-testid="audience-all">All audiences</button>
            {TRAINING_AUDIENCES.map((a) => <button key={a} onClick={() => setAud(a)} className={`rounded-full px-4 py-2 text-xs font-semibold ${aud === a ? "bg-brand-primary text-white" : "bg-white"}`} data-testid={`audience-${a.toLowerCase().replace(/[^a-z]+/g, "-")}`}>{a}</button>)}
          </div>
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="mt-4 h-10 rounded-md border border-input bg-white px-3 text-sm" data-testid="course-category-filter">
            <option value="">All categories</option>{cats.map((c) => <option key={c}>{c}</option>)}
          </select>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {courses.map((c) => (
              <Link key={c.id} to={`/training/${c.slug}`} className="card-soft card-soft-hover flex flex-col p-6" data-testid={`course-card-${c.slug}`}>
                <span className="self-start rounded-full bg-brand-mint px-3 py-1 text-[10px] font-bold text-brand-mintText">{c.category}</span>
                <h3 className="mt-4 text-xl leading-tight">{c.title}</h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-brand-sub">{c.summary}</p>
                <div className="mt-5 space-y-1.5 border-t border-brand-line pt-4 text-xs text-brand-ink/75">
                  <div className="flex items-center gap-2"><Clock className="h-3.5 w-3.5" />{c.duration}</div>
                  <div className="flex items-center gap-2"><MonitorSmartphone className="h-3.5 w-3.5" />{c.format}</div>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-primary">View course <ArrowRight className="h-3.5 w-3.5" /></span>
              </Link>
            ))}
            {data && !courses.length && <p className="text-sm text-brand-sub">No courses match these filters.</p>}
          </div>
        </div>
      </section>

      <section id="partner" className="container-x scroll-mt-24 grid gap-10 py-24 lg:grid-cols-2">
        <div className="space-y-6">
          <SectionHead eyebrow="Co-engineered learning" title="Training partnerships & corporate training." />
          <div className="card-soft p-7"><Handshake className="h-6 w-6 text-brand-bronze" /><h3 className="mt-4 text-2xl">For training institutes</h3><p className="mt-2 text-sm text-brand-sub">Partner with us on curriculum input, student referrals, trainer development and graduate placement support.</p></div>
          <div className="card-soft p-7"><Building className="h-6 w-6 text-brand-bronze" /><h3 className="mt-4 text-2xl">Corporate & in-house training</h3><p className="mt-2 text-sm text-brand-sub">Custom training delivered at your spa, hotel or salon — service standards, techniques, guest experience and leadership.</p></div>
        </div>
        <div className="card-soft p-6 sm:p-10" data-testid="training-partnership">
          <h3 className="text-2xl">Enquire about partnership or corporate training</h3>
          <div className="mt-8">
            <EnquiryForm source="corporate_training" testid="corporate-training" submitLabel="Send Enquiry"
              services={["Corporate / in-house training", "Training partnership", "Trainer development", "Graduate placement"]} serviceLabel="I'm interested in"
              extra={[{ name: "participants", label: "Number of participants" }]} />
          </div>
        </div>
      </section>
    </div>
  );
}
