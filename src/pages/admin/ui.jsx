export const STAGES = ["New Lead", "Contacted", "Qualified", "Consultation", "Proposal Sent", "Negotiation", "Converted", "Lost"];

export const SOURCE_LABEL = {
  consultation: "Consultancy", digital_marketing: "Digital marketing", luxury_advisory: "Luxury advisory", assessment: "Assessment",
  training: "Course enquiry", corporate_training: "Corporate training", training_partnership: "Training partnership", employer: "Employer vacancy",
  hr_application: "Job application", hr_services: "HR services", contact: "Contact form", partnership: "Partnership", order: "Shop order", manual: "Added by hand",
};
export const sourceLabel = (s) => SOURCE_LABEL[s] || (s || "").replace(/_/g, " ");

export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" });

export function ago(iso) {
  const s = (Date.now() - new Date(iso)) / 1000;
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export const when = (iso) =>
  new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kathmandu" });

// "2026-12-24" -> "Today" / "Tomorrow" / "Thu 26 Dec"
export function dueLabel(d) {
  if (!d) return "";
  const t = today();
  if (d === t) return "Today";
  const diff = Math.round((new Date(d) - new Date(t)) / 86400000);
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

export const stageTone = (s) =>
  s === "Converted" ? "bg-brand-dark text-white" : s === "Lost" ? "bg-[#f3e7e5] text-[#7a2f22]" : s === "New Lead" ? "bg-[#fff1dd] text-[#5f401a]" : "bg-brand-mint text-brand-mintText";

export function PageHead({ title, text, children }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-serif text-[34px] leading-[1.1] sm:text-[40px]">{title}</h1>
        {text && <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-brand-sub">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

export const Page = ({ children, wide }) => <div className={`mx-auto w-full px-5 py-10 sm:px-10 lg:py-14 ${wide ? "max-w-[1180px]" : "max-w-[960px]"}`}>{children}</div>;

export const input = "h-11 w-full rounded-[10px] border border-brand-line bg-white px-3.5 text-[14px] text-brand-ink placeholder:text-[#7b8a94] transition-colors hover:border-[#cfcdca] focus:border-brand-primary";
export const btn = "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand-dark px-5 text-[13px] font-semibold text-white transition-colors hover:bg-brand-primary disabled:opacity-50";
export const btnQuiet = "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-brand-line bg-white px-5 text-[13px] font-semibold text-brand-ink transition-colors hover:border-brand-primary disabled:opacity-50";

export function Label({ text, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[12px] font-semibold text-brand-sub">{text}</span>
      {children}
    </label>
  );
}

export const Empty = ({ title, text, children }) => (
  <div className="py-20 text-center">
    <p className="font-serif text-[24px]">{title}</p>
    {text && <p className="mx-auto mt-2 max-w-sm text-[14px] leading-relaxed text-brand-sub">{text}</p>}
    {children && <div className="mt-6">{children}</div>}
  </div>
);
