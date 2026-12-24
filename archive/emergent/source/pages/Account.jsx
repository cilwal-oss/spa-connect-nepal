import { Link, Navigate } from "react-router-dom";
import { Show, useUser } from "@clerk/react";
import { FileText, Package, MessageSquare, Briefcase } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { useFetch, useMe, npr } from "../lib/api";

const Empty = ({ text, to, label }) => <div className="card-soft p-8 text-center text-sm text-brand-sub">{text}{to && <div><Link to={to} className="btn-primary mt-4">{label}</Link></div>}</div>;

function AccountBody() {
  const { user } = useUser();
  const { me, isStaff } = useMe();
  const { data: assessments } = useFetch("/my/assessments");
  const { data: orders } = useFetch("/my/orders");
  const { data: enquiries } = useFetch("/my/enquiries");
  const { data: apps } = useFetch("/my/applications");
  return (
    <div className="container-x py-16" data-testid="account-page">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div><div className="eyebrow">My account</div><h1 className="h-display mt-3 !text-4xl">Welcome, {user?.firstName || user?.primaryEmailAddress?.emailAddress}</h1><p className="mt-2 text-sm text-brand-sub">Role: <span className="font-semibold capitalize" data-testid="account-role">{me?.role || "…"}</span></p></div>
        {isStaff && <Link to="/admin" className="btn-primary" data-testid="account-admin-link">Open CRM dashboard</Link>}
      </div>
      <Tabs defaultValue="assessments" className="mt-10">
        <TabsList className="flex-wrap">
          <TabsTrigger value="assessments" data-testid="account-tab-assessments"><FileText className="mr-2 h-4 w-4" />Assessments</TabsTrigger>
          <TabsTrigger value="orders" data-testid="account-tab-orders"><Package className="mr-2 h-4 w-4" />Orders</TabsTrigger>
          <TabsTrigger value="enquiries" data-testid="account-tab-enquiries"><MessageSquare className="mr-2 h-4 w-4" />Enquiries</TabsTrigger>
          <TabsTrigger value="applications" data-testid="account-tab-applications"><Briefcase className="mr-2 h-4 w-4" />Applications</TabsTrigger>
        </TabsList>
        <TabsContent value="assessments" className="mt-6 space-y-3">
          {assessments?.length ? assessments.map((a) => (
            <Link key={a.id} to={`/report/${a.id}?token=${a.token}`} className="card-soft card-soft-hover flex items-center justify-between p-5" data-testid={`account-assessment-${a.id}`}>
              <div><div className="font-serif text-xl">{a.answers?.business_name}</div><div className="text-xs text-brand-sub">{a.created_at.slice(0, 10)} · {a.maturity}</div></div><div className="font-serif text-3xl text-brand-primary">{a.score}</div>
            </Link>
          )) : <Empty text="No assessments yet." to="/assessment" label="Take the assessment" />}
        </TabsContent>
        <TabsContent value="orders" className="mt-6 space-y-3">
          {orders?.length ? orders.map((o) => (
            <div key={o.id} className="card-soft p-5" data-testid={`account-order-${o.order_no}`}>
              <div className="flex flex-wrap justify-between gap-2"><div className="font-semibold">{o.order_no}</div><span className="rounded-full bg-brand-mint px-3 py-1 text-xs font-semibold text-brand-mintText">{o.status}</span></div>
              <div className="mt-1 text-xs text-brand-sub">{o.created_at.slice(0, 10)} · {o.items.length} item(s) · {npr(o.total)} · {o.payment_status}</div>
            </div>
          )) : <Empty text="No orders yet." to="/shop" label="Visit the store" />}
        </TabsContent>
        <TabsContent value="enquiries" className="mt-6 space-y-3">
          {enquiries?.length ? enquiries.map((e) => (
            <div key={e.id} className="card-soft p-5"><div className="flex justify-between"><span className="font-semibold capitalize">{e.source.replace(/_/g, " ")}</span><span className="text-xs text-brand-sub">{e.created_at.slice(0, 10)}</span></div><div className="mt-1 text-xs text-brand-sub">{e.service_interest || e.message}</div></div>
          )) : <Empty text="No enquiries yet." />}
        </TabsContent>
        <TabsContent value="applications" className="mt-6 space-y-3">
          {apps?.length ? apps.map((a) => (
            <div key={a.id} className="card-soft flex justify-between p-5"><div><div className="font-semibold">{a.job_title}</div><div className="text-xs text-brand-sub">{a.created_at.slice(0, 10)}</div></div><span className="text-xs font-semibold">{a.status}</span></div>
          )) : <Empty text="No applications yet." to="/hr-workforce#jobs" label="View openings" />}
        </TabsContent>
      </Tabs>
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
