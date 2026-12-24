import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, Clock, MonitorSmartphone, Users, BadgeCheck, Wallet } from "lucide-react";
import { useFetch } from "../lib/api";
import EnquiryForm from "../components/common/EnquiryForm";

export default function CourseDetail() {
  const { slug } = useParams();
  const { data: c, error } = useFetch(`/courses/${slug}`);
  if (error) return <div className="container-x py-24">Course not found.</div>;
  if (!c) return <div className="container-x py-24 text-brand-sub">Loading…</div>;
  const facts = [[Clock, "Duration", c.duration], [MonitorSmartphone, "Format", c.format], [Users, "For", c.audience], [BadgeCheck, "Eligibility", c.eligibility], [Wallet, "Fee", c.fee]];
  return (
    <div className="container-x grid gap-12 py-16 lg:grid-cols-[1.2fr_1fr]" data-testid="course-detail-page">
      <div>
        <Link to="/training" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-primary"><ArrowLeft className="h-4 w-4" />All courses</Link>
        <div className="mt-8"><span className="pill-tag">{c.category}</span></div>
        <h1 className="h-display mt-5 !text-4xl sm:!text-5xl" data-testid="course-title">{c.title}</h1>
        <p className="lead-text mt-5">{c.description}</p>
        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {facts.map(([I, l, v]) => <div key={l} className="card-soft flex gap-3 p-4"><I className="h-5 w-5 shrink-0 text-brand-primary" /><div><div className="field-label !mb-0.5">{l}</div><div className="text-sm font-semibold">{v}</div></div></div>)}
        </div>
        <h2 className="mt-12 text-3xl">Learning outcomes</h2>
        <ul className="mt-5 space-y-3" data-testid="course-outcomes">{c.outcomes.map((o) => <li key={o} className="flex gap-3 text-sm"><Check className="mt-0.5 h-4 w-4 text-brand-primary" />{o}</li>)}</ul>
      </div>
      <div className="card-soft h-fit p-6 sm:p-8 lg:sticky lg:top-24" data-testid="course-register">
        <h3 className="text-2xl">Enquire or register interest</h3>
        <p className="mb-6 mt-1 text-sm text-brand-sub">We'll share upcoming batch dates, fees and next steps.</p>
        <EnquiryForm source="training" testid="course-enquiry" compact submitLabel="Register Interest" defaultServices={[c.title]}
          extra={[{ name: "enquiry_type", label: "I want to", options: ["Register for next batch", "Ask a question", "Group / corporate booking"] }]} />
      </div>
    </div>
  );
}
