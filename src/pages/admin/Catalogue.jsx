import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useApi, useFetch, errMsg, npr } from "../../lib/api";
import { TRAINING_AUDIENCES } from "../../data/content";
import { Page, PageHead, Empty, Label, input, btn, btnQuiet } from "./ui";

const PRODUCT_CATS = ["Spa Equipment", "Massage Accessories", "Professional Spa Supplies", "Beauty & Wellness Products", "Training Materials", "Business Resources"];

// type: text | textarea | number | bool | list (one per line) | select
const KINDS = {
  products: {
    title: "Products", one: "product", text: "The shop catalogue. Prices are in NPR.",
    name: (r) => r.name, sub: (r) => [r.category, npr(r.price_npr), `${r.stock ?? 0} in stock`].join(" · "), thumb: (r) => r.image,
    fields: [
      { k: "name", label: "Name", required: true, wide: true }, { k: "category", label: "Category", type: "select", options: PRODUCT_CATS },
      { k: "price_npr", label: "Price (NPR)", type: "number" }, { k: "stock", label: "Stock", type: "number" }, { k: "sku", label: "SKU" },
      { k: "image", label: "Image URL", wide: true }, { k: "description", label: "Description", type: "textarea" },
      { k: "featured", label: "Featured on the home page", type: "bool", default: false }, { k: "published", label: "Shown in the shop", type: "bool" },
    ],
  },
  courses: {
    title: "Courses", one: "course", text: "The Academy's course list.",
    name: (r) => r.title, sub: (r) => [r.category, r.duration, r.audience].filter(Boolean).join(" · "),
    fields: [
      { k: "title", label: "Title", required: true, wide: true }, { k: "category", label: "Category" },
      { k: "audience", label: "Who it's for", type: "select", options: TRAINING_AUDIENCES }, { k: "duration", label: "Duration" },
      { k: "format", label: "Format" }, { k: "eligibility", label: "Eligibility" }, { k: "fee", label: "Fee", default: "On enquiry" },
      { k: "summary", label: "Short summary", type: "textarea" }, { k: "description", label: "Full description", type: "textarea" },
      { k: "outcomes", label: "Learning outcomes (one per line)", type: "list" }, { k: "published", label: "Shown on the website", type: "bool" },
    ],
  },
  articles: {
    title: "Articles", one: "article", text: "Insights articles.",
    name: (r) => r.title, sub: (r) => [r.category, r.read_time].filter(Boolean).join(" · "), thumb: (r) => r.image,
    fields: [
      { k: "title", label: "Title", required: true, wide: true }, { k: "category", label: "Category" }, { k: "read_time", label: "Read time", default: "4 min read" },
      { k: "image", label: "Image URL", wide: true }, { k: "excerpt", label: "Excerpt", type: "textarea" },
      { k: "body", label: "Body (one paragraph per line)", type: "list" }, { k: "published", label: "Published", type: "bool" },
    ],
  },
  jobs: {
    title: "Job listings", one: "job listing", text: "Vacancies sent in by employers arrive as Pending. Set them to Open to show them on the HR page.",
    name: (r) => r.title, sub: (r) => [r.employer, r.location, r.status].filter(Boolean).join(" · "),
    fields: [
      { k: "title", label: "Role", required: true, wide: true }, { k: "employer", label: "Employer" }, { k: "location", label: "Location" },
      { k: "type", label: "Type", type: "select", options: ["Full-time", "Part-time", "Contract", "Seasonal"] }, { k: "salary", label: "Salary", default: "Negotiable" },
      { k: "status", label: "Status", type: "select", options: ["open", "pending", "closed"], default: "pending" },
      { k: "description", label: "Description", type: "textarea" }, { k: "requirements", label: "Requirements (one per line)", type: "list" },
    ],
  },
};

const toForm = (fields, row = {}) => Object.fromEntries(fields.map((x) => {
  const v = row[x.k];
  return [x.k, x.type === "list" ? (v || []).join("\n") : x.type === "bool" ? (v ?? x.default ?? true) : (v ?? x.default ?? (x.type === "select" ? x.options[0] : ""))];
}));
const fromForm = (fields, f) => Object.fromEntries(fields.map((x) => [x.k, x.type === "list" ? f[x.k].split("\n").map((s) => s.trim()).filter(Boolean) : x.type === "number" ? Number(f[x.k]) || 0 : f[x.k]]));

function Editor({ kind, cfg, id }) {
  const call = useApi();
  const nav = useNavigate();
  const { data: rows } = useFetch(`/admin/items/${kind}`);
  const row = id === "new" ? {} : rows?.find((r) => r.id === id);
  const [f, setF] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (row && !f) setF(toForm(cfg.fields, row)); }, [row, f, cfg.fields]);
  if (rows && id !== "new" && !row) return <Page><Empty title="Not found" /></Page>;
  if (!f) return <Page><p className="text-sm text-brand-sub">Loading…</p></Page>;
  const back = `/admin/catalogue/${kind}`;
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const body = { ...row, ...fromForm(cfg.fields, f) };
      if (id === "new") await call("post", `/admin/items/${kind}`, body); else await call("put", `/admin/items/${kind}/${id}`, body);
      toast.success("Saved"); nav(back);
    } catch (err) { toast.error(errMsg(err)); setBusy(false); }
  };
  const remove = async () => {
    if (!window.confirm(`Delete this ${cfg.one}? This can't be undone.`)) return;
    try { await call("delete", `/admin/items/${kind}/${id}`); toast.success("Deleted"); nav(back); } catch (err) { toast.error(errMsg(err)); }
  };
  return (
    <Page>
      <Link to={back} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-sub hover:text-brand-ink"><ArrowLeft className="h-4 w-4" />{cfg.title}</Link>
      <h1 className="mt-5 font-serif text-[34px] leading-tight">{id === "new" ? `New ${cfg.one}` : cfg.name(row)}</h1>
      <form onSubmit={save} className="mt-10 grid max-w-[720px] gap-5 sm:grid-cols-2" data-testid={`${kind}-form`}>
        {cfg.fields.map((x) => x.type === "bool" ? (
          <label key={x.k} className="flex items-center gap-3 text-[14px] sm:col-span-2">
            <input type="checkbox" className="h-[18px] w-[18px] accent-[#0e4a45]" checked={!!f[x.k]} onChange={(e) => setF({ ...f, [x.k]: e.target.checked })} />{x.label}
          </label>
        ) : (
          <Label key={x.k} text={x.label} className={x.wide || x.type === "textarea" || x.type === "list" ? "sm:col-span-2" : ""}>
            {x.type === "textarea" || x.type === "list" ? <textarea rows={x.type === "list" ? 6 : 4} className={`${input} h-auto py-3 leading-relaxed`} value={f[x.k]} onChange={(e) => setF({ ...f, [x.k]: e.target.value })} />
              : x.type === "select" ? <select className={input} value={f[x.k]} onChange={(e) => setF({ ...f, [x.k]: e.target.value })}>{x.options.map((o) => <option key={o}>{o}</option>)}</select>
              : <input className={input} required={x.required} type={x.type === "number" ? "number" : "text"} min={x.type === "number" ? 0 : undefined} value={f[x.k]} onChange={(e) => setF({ ...f, [x.k]: e.target.value })} data-testid={`${kind}-field-${x.k}`} />}
          </Label>
        ))}
        <div className="mt-4 flex items-center gap-3 sm:col-span-2">
          <button disabled={busy} className={btn} data-testid={`${kind}-save`}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}</button>
          <Link to={back} className={btnQuiet}>Cancel</Link>
          {id !== "new" && <button type="button" onClick={remove} className="ml-auto text-[13px] font-semibold text-[#a33a2a] hover:underline">Delete</button>}
        </div>
      </form>
    </Page>
  );
}

export default function Catalogue() {
  const { kind, id } = useParams();
  const cfg = KINDS[kind];
  const { data } = useFetch(`/admin/items/${kind}`);
  if (!cfg) return <Page><Empty title="Not found" /></Page>;
  if (id) return <Editor key={`${kind}-${id}`} kind={kind} cfg={cfg} id={id} />;
  const hidden = (r) => r.published === false || (kind === "jobs" && r.status !== "open");
  return (
    <Page>
      <PageHead title={cfg.title} text={cfg.text}><Link to={`/admin/catalogue/${kind}/new`} className={btn} data-testid={`${kind}-add`}><Plus className="h-4 w-4" />Add {cfg.one}</Link></PageHead>
      {!data ? <p className="mt-10 text-sm text-brand-sub">Loading…</p> : !data.length ? <Empty title={`No ${cfg.title.toLowerCase()} yet`} /> : (
        <ul className="mt-10 divide-y divide-brand-line border-y border-brand-line">
          {data.map((r) => (
            <li key={r.id}>
              <Link to={`/admin/catalogue/${kind}/${r.id}`} className="flex items-center gap-4 py-4 transition-colors hover:bg-white/60" data-testid={`${kind}-row-${r.id}`}>
                {cfg.thumb && (cfg.thumb(r) ? <img src={cfg.thumb(r)} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" /> : <span className="h-12 w-12 shrink-0 rounded-lg bg-brand-sand" />)}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{cfg.name(r)}</span>
                  <span className="block truncate text-[13px] text-brand-sub">{cfg.sub(r)}</span>
                </span>
                {hidden(r) && <span className="rounded-full bg-brand-sand px-2.5 py-1 text-[12px] font-semibold text-brand-sub">{kind === "jobs" ? r.status : "Hidden"}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
