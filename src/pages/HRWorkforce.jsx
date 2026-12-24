import { useState } from "react";
import { Building2, UserRound, MapPin, Briefcase, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { PageHero, SectionHead, ServiceGrid } from "../components/common/Blocks";
import EnquiryForm, { Field, SuccessCard } from "../components/common/EnquiryForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { HR } from "../data/content";
import { useApi, useFetch, errMsg } from "../lib/api";

function ProfileForm({ jobId, onDone, testid }) {
  const call = useApi();
  const blank = { name: "", email: "", phone: "", location: "", role_sought: "", experience_years: "", skills: "", message: "" };
  const [f, setF] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { const r = await call("post", jobId ? `/jobs/${jobId}/apply` : "/talent", f); setDone(r); onDone?.(); toast.success("Submitted"); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  if (done) return <SuccessCard title="Application received" message={done.message} testid={`${testid}-success`} />;
  return (
    <form onSubmit={submit} className="space-y-4" data-testid={`${testid}-form`}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name *"><Input required value={f.name} onChange={set("name")} data-testid={`${testid}-name`} /></Field>
        <Field label="Email *"><Input required type="email" value={f.email} onChange={set("email")} data-testid={`${testid}-email`} /></Field>
        <Field label="Phone"><Input value={f.phone} onChange={set("phone")} data-testid={`${testid}-phone`} /></Field>
        <Field label="Current location"><Input value={f.location} onChange={set("location")} data-testid={`${testid}-location`} /></Field>
        {!jobId && <Field label="Role you're seeking"><Input value={f.role_sought} onChange={set("role_sought")} data-testid={`${testid}-role`} /></Field>}
        <Field label="Years of experience"><Input value={f.experience_years} onChange={set("experience_years")} data-testid={`${testid}-experience`} /></Field>
      </div>
      <Field label="Skills & qualifications"><Textarea rows={2} value={f.skills} onChange={set("skills")} data-testid={`${testid}-skills`} /></Field>
      <Field label="About you"><Textarea rows={3} value={f.message} onChange={set("message")} data-testid={`${testid}-message`} /></Field>
      <button disabled={busy} className="btn-primary" data-testid={`${testid}-submit`}>{jobId ? "Submit Application" : "Submit My Profile"} <ArrowRight className="h-4 w-4" /></button>
    </form>
  );
}

function JobBoard() {
  const { data: jobs } = useFetch("/jobs");
  const [job, setJob] = useState(null);
  return (
    <section id="jobs" className="scroll-mt-24 bg-brand-sand/60 py-24" data-testid="job-board">
      <div className="container-x">
        <SectionHead eyebrow="Opportunities" title="Current openings." text="Roles shared with us by employers in our network. Employer names are shown once vacancies are confirmed." />
        <div className="mt-10 space-y-4">
          {(jobs || []).map((j) => (
            <div key={j.id} className="card-soft flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between" data-testid={`job-${j.id}`}>
              <div>
                <h3 className="text-2xl">{j.title}</h3>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-brand-sub"><span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />{j.employer}</span><span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{j.location}</span><span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{j.type} · {j.salary}</span></div>
                <p className="mt-3 max-w-2xl text-sm text-brand-ink/75">{j.description}</p>
              </div>
              <button onClick={() => setJob(j)} className="btn-primary shrink-0" data-testid={`job-apply-${j.id}`}>Apply now</button>
            </div>
          ))}
          {jobs && !jobs.length && <p className="text-sm text-brand-sub">No open roles right now — submit your profile below and we'll contact you.</p>}
        </div>
      </div>
      <Dialog open={!!job} onOpenChange={(o) => !o && setJob(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle className="font-serif text-2xl">Apply: {job?.title}</DialogTitle></DialogHeader>
          {job && <ProfileForm key={job.id} jobId={job.id} testid="job-application" />}
        </DialogContent>
      </Dialog>
    </section>
  );
}

export default function HRWorkforce() {
  return (
    <div data-testid="hr-page">
      <PageHero testid="hr-hero" tag="Workforce solutions · Recruitment & HR" title="Great Businesses Begin With" italic="Great People."
        text="From sourcing skilled therapists to designing HR structures, we provide people solutions for spas, salons, wellness centres and hospitality businesses."
        image="/img/hr-lounge.jpg" primary={{ to: "#journeys", label: "Hire or Apply" }} secondary={{ to: "#jobs", label: "View Openings" }}
        badge={{ eyebrow: "For employers & professionals", text: "Building people, strengthening businesses." }} />
      <section className="container-x py-24">
        <SectionHead eyebrow="HR & workforce services" title="Nine workforce solutions for wellness businesses." />
        <div className="mt-12"><ServiceGrid items={HR} testid="hr-service" /></div>
      </section>
      <JobBoard />
      <section id="journeys" className="container-x scroll-mt-24 py-24" data-testid="hr-journeys">
        <SectionHead eyebrow="Two journeys" title="Hiring, or looking for your next role?" />
        <Tabs defaultValue="employer" className="mt-10">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="employer" data-testid="tab-employer"><Building2 className="mr-2 h-4 w-4" />I'm an employer</TabsTrigger>
            <TabsTrigger value="professional" data-testid="tab-professional"><UserRound className="mr-2 h-4 w-4" />I'm a professional</TabsTrigger>
          </TabsList>
          <TabsContent value="employer" className="card-soft mt-6 p-6 sm:p-10">
            <h3 className="text-2xl">Submit a vacancy or recruitment requirement</h3>
            <p className="mb-8 mt-1 text-sm text-brand-sub">Vacancies are reviewed by our team before they are published on the job board.</p>
            <EnquiryForm source="employer" testid="employer" submitLabel="Submit Vacancy" messageLabel="Role description & requirements"
              services={["Recruitment support", "Job placement", "Workforce planning", "Job descriptions", "HR policies", "Staff training"]} serviceLabel="Also interested in"
              extra={[{ name: "role_title", label: "Role title *" }, { name: "positions", label: "Number of positions" }, { name: "employment_type", label: "Employment type", options: ["Full-time", "Part-time", "Contract", "Seasonal"] }, { name: "salary", label: "Salary range (NPR)" }]} />
          </TabsContent>
          <TabsContent value="professional" className="card-soft mt-6 p-6 sm:p-10">
            <h3 className="text-2xl">Submit your professional profile</h3>
            <p className="mb-8 mt-1 text-sm text-brand-sub">We'll match you with suitable opportunities in our network.</p>
            <ProfileForm testid="talent" />
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
