import { useState } from "react";
import { CheckCircle2, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { useApi, errMsg } from "../../lib/api";

// Reusable enquiry form — every submission becomes a CRM lead.
export function Field({ label, children }) {
  return <label className="block"><span className="field-label">{label}</span>{children}</label>;
}

export function ChipSelect({ options, value = [], onChange, testid, multi = true }) {
  const toggle = (o) => (multi ? onChange(value.includes(o) ? value.filter((v) => v !== o) : [...value, o]) : onChange([o]));
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button type="button" key={o} onClick={() => toggle(o)} data-testid={`${testid}-${o.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${value.includes(o) ? "border-brand-primary bg-brand-primary text-white" : "border-brand-line bg-white text-brand-ink hover:border-brand-primary"}`}>
          {o}
        </button>
      ))}
    </div>
  );
}

export function SuccessCard({ title = "Enquiry received", reference, message, onReset, testid = "enquiry-success" }) {
  return (
    <div className="rounded-2xl border border-[#cfe6dc] bg-brand-mint p-8 text-center animate-fade-up" data-testid={testid}>
      <CheckCircle2 className="mx-auto h-10 w-10 text-brand-primary" />
      <h3 className="mt-4 text-2xl">{title}</h3>
      {reference && <p className="mt-2 text-sm font-semibold text-brand-mintText" data-testid={`${testid}-reference`}>Reference: {reference}</p>}
      <p className="mt-2 text-sm text-brand-sub">{message}</p>
      {onReset && <button onClick={onReset} className="mt-5 text-sm font-semibold text-brand-primary underline">Send another enquiry</button>}
    </div>
  );
}

export default function EnquiryForm({ source, services = [], extra = [], testid = "enquiry", submitLabel = "Submit Enquiry", messageLabel = "How can we help?", serviceLabel = "Services of interest", defaultServices = [], compact = false }) {
  const call = useApi();
  const blank = { name: "", email: "", phone: "", company: "", location: "", message: "" };
  const [f, setF] = useState(blank);
  const [svc, setSvc] = useState(defaultServices);
  const [details, setDetails] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await call("post", "/enquiries", { ...f, source, service_interest: svc.join(", "), details });
      setDone(res);
      toast.success("Enquiry submitted");
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  if (done) return <SuccessCard reference={done.reference} message={done.message} testid={`${testid}-success`} onReset={() => { setDone(null); setF(blank); setSvc(defaultServices); setDetails({}); }} />;

  return (
    <form onSubmit={submit} className="space-y-5" data-testid={`${testid}-form`}>
      <div className={`grid gap-4 ${compact ? "" : "sm:grid-cols-2"}`}>
        <Field label="Full name *"><Input required value={f.name} onChange={set("name")} data-testid={`${testid}-name`} /></Field>
        <Field label="Email *"><Input required type="email" value={f.email} onChange={set("email")} data-testid={`${testid}-email`} /></Field>
        <Field label="Phone / WhatsApp"><Input value={f.phone} onChange={set("phone")} data-testid={`${testid}-phone`} /></Field>
        <Field label="Business / organisation"><Input value={f.company} onChange={set("company")} data-testid={`${testid}-company`} /></Field>
        <Field label="Location"><Input value={f.location} onChange={set("location")} data-testid={`${testid}-location`} /></Field>
        {extra.map((x) => (
          <Field key={x.name} label={x.label}>
            {x.options ? (
              <select className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm" value={details[x.name] || ""} onChange={(e) => setDetails({ ...details, [x.name]: e.target.value })} data-testid={`${testid}-${x.name}`}>
                <option value="">Select…</option>
                {x.options.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : (
              <Input type={x.type || "text"} value={details[x.name] || ""} onChange={(e) => setDetails({ ...details, [x.name]: e.target.value })} data-testid={`${testid}-${x.name}`} />
            )}
          </Field>
        ))}
      </div>
      {services.length > 0 && <Field label={serviceLabel}><ChipSelect options={services} value={svc} onChange={setSvc} testid={`${testid}-service`} /></Field>}
      <Field label={messageLabel}><Textarea rows={4} value={f.message} onChange={set("message")} data-testid={`${testid}-message`} /></Field>
      <button disabled={busy} className="btn-primary w-full sm:w-auto" data-testid={`${testid}-submit`}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <>{submitLabel} <ArrowRight className="h-4 w-4" /></>}
      </button>
    </form>
  );
}
