import { Link, Navigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Show, useUser } from "@/lib/auth";
import { useFetch, useMe, npr } from "../lib/api";

const SOURCE = { consultation: "Business consultancy", digital_marketing: "Digital marketing", luxury_advisory: "Luxury advisory", training: "Course enquiry", corporate_training: "Corporate training", employer: "Vacancy", hr_services: "HR services", contact: "Message", partnership: "Partnership" };
const date = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const ORDER_NOTE = { "Pending confirmation": "We'll call you to confirm delivery and payment.", Confirmed: "Confirmed. We'll let you know when it ships.", Shipped: "On its way.", Delivered: "Delivered.", Cancelled: "Cancelled." };

function Section({ title, children }) {
  return (
    <section className="mt-16 first:mt-0">
      <h2 className="font-serif text-[26px] font-medium">{title}</h2>
      <ul className="mt-4 divide-y divide-brand-line border-y border-brand-line">{children}</ul>
    </section>
  );
}

function AccountBody() {
  const { user } = useUser();
  const { me, isStaff } = useMe();
  const { data: orders } = useFetch("/my/orders");
  const { data: assessments } = useFetch("/my/assessments");
  const { data: enquiries } = useFetch("/my/enquiries");
  const { data: apps } = useFetch("/my/applications");
  const loaded = orders && assessments && enquiries && apps;
  const nothing = loaded && !orders.length && !assessments.length && !enquiries.length && !apps.length;
  const name = user?.firstName || me?.name;

  return (
    <div className="account mx-auto w-full max-w-[760px] px-5 py-16 sm:px-8 sm:py-20" data-testid="account-page">
      <h1 className="font-serif text-[40px] font-medium leading-[1.1] sm:text-[48px]">{name ? `Hello, ${name}` : "Your account"}</h1>
      <p className="mt-3 text-[15px] text-brand-sub">{user?.primaryEmailAddress?.emailAddress || me?.email}</p>
      {isStaff && <Link to="/admin" className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand-primary" data-testid="account-admin-link">Open the CRM <ArrowRight className="h-4 w-4" /></Link>}

      <div className="mt-16">
        {!loaded ? <p className="text-sm text-brand-sub">Loading…</p> : nothing ? (
          <div className="border-y border-brand-line py-14" data-testid="account-empty">
            <p className="font-serif text-[26px]">Nothing here yet</p>
            <p className="mt-2 max-w-md text-[15px] leading-relaxed text-brand-sub">Orders, assessment reports and messages you send us will appear here, so you can come back to them any time.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/assessment" className="btn-primary">Take the free assessment</Link>
              <Link to="/shop" className="btn-ghost">Visit the store</Link>
            </div>
          </div>
        ) : (
          <>
            {orders.length > 0 && <Section title="Orders">{orders.map((o) => (
              <li key={o.id} className="py-6" data-testid={`account-order-${o.order_no}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2"><span className="text-[16px] font-semibold">{o.order_no}</span><span className="font-serif text-[22px]">{npr(o.total)}</span></div>
                <p className="mt-1 text-[14px] text-brand-sub">{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</p>
                <p className="mt-2 text-[14px]"><span className="font-semibold text-brand-mintText">{o.status}</span> · {ORDER_NOTE[o.status]} <span className="text-brand-sub">Placed {date(o.created_at)}.</span></p>
              </li>
            ))}</Section>}
            {assessments.length > 0 && <Section title="Assessment reports">{assessments.map((a) => (
              <li key={a.id}>
                <Link to={`/report/${a.id}?token=${a.token}`} className="group flex items-center gap-6 py-6" data-testid={`account-assessment-${a.id}`}>
                  <span className="font-serif text-[40px] leading-none text-brand-primary">{a.score}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-[16px] font-semibold">{a.answers?.business_name}</span><span className="block text-[14px] text-brand-sub">{a.maturity} · {date(a.created_at)}</span></span>
                  <span className="inline-flex items-center gap-1 text-[14px] font-semibold text-brand-primary">Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
                </Link>
              </li>
            ))}</Section>}
            {enquiries.length > 0 && <Section title="Messages you sent">{enquiries.map((e) => (
              <li key={e.id} className="py-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2"><span className="text-[16px] font-semibold">{SOURCE[e.source] || "Enquiry"}</span><span className="text-[13px] text-brand-sub">{date(e.created_at)} · Ref {e.reference}</span></div>
                {(e.service_interest || e.message) && <p className="mt-1 line-clamp-2 text-[14px] leading-relaxed text-brand-sub">{e.service_interest || e.message}</p>}
              </li>
            ))}</Section>}
            {apps.length > 0 && <Section title="Job applications">{apps.map((a) => (
              <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-2 py-6">
                <span><span className="block text-[16px] font-semibold">{a.job_title}</span><span className="text-[13px] text-brand-sub">{date(a.created_at)}</span></span>
                <span className="text-[14px] font-semibold text-brand-mintText">{a.status === "New" ? "Received" : a.status}</span>
              </li>
            ))}</Section>}
          </>
        )}
      </div>
    </div>
  );
}

export default function Account() {
  return (
    <>
      <Show when="signed-in"><AccountBody /></Show>
      <Show when="signed-out"><Navigate to="/sign-in?redirect_url=/account" replace /></Show>
    </>
  );
}
