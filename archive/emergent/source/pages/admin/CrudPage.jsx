import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Field } from "../../components/common/EnquiryForm";
import { useApi, useFetch, errMsg } from "../../lib/api";
import { PageTitle } from "./Dashboard";

// Generic admin CRUD table. fields: [{k,label,type:'text'|'textarea'|'number'|'bool'|'list'|'select',options}]
function toForm(fields, row) {
  const f = {};
  fields.forEach((x) => { const v = row?.[x.k]; f[x.k] = x.type === "list" ? (v || []).join("\n") : x.type === "bool" ? (v ?? x.default ?? true) : (v ?? x.default ?? ""); });
  return f;
}

function fromForm(fields, f) {
  const out = {};
  fields.forEach((x) => { out[x.k] = x.type === "list" ? f[x.k].split("\n").map((s) => s.trim()).filter(Boolean) : x.type === "number" ? Number(f[x.k]) || 0 : f[x.k]; });
  return out;
}

export default function CrudPage({ title, text, endpoint, fields, columns, testid, canCreate = true }) {
  const call = useApi();
  const { data, reload } = useFetch(`/admin/${endpoint}`);
  const [edit, setEdit] = useState(null);
  const [f, setF] = useState({});
  const open = (row) => { setEdit(row || {}); setF(toForm(fields, row)); };
  const save = async (e) => {
    e.preventDefault();
    try {
      const body = fromForm(fields, f);
      if (edit.id) await call("put", `/admin/${endpoint}/${edit.id}`, body); else await call("post", `/admin/${endpoint}`, body);
      toast.success("Saved"); setEdit(null); reload();
    } catch (err) { toast.error(errMsg(err)); }
  };
  const del = async (row) => {
    if (!window.confirm("Delete this item? This cannot be undone.")) return;
    try { await call("delete", `/admin/${endpoint}/${row.id}`); toast.success("Deleted"); reload(); } catch (err) { toast.error(errMsg(err)); }
  };
  return (
    <div data-testid={`admin-${testid}`}>
      <PageTitle title={title} text={text}>{canCreate && <button onClick={() => open(null)} className="btn-primary !rounded-lg !py-2" data-testid={`${testid}-add-button`}><Plus className="h-4 w-4" />Add new</button>}</PageTitle>
      <div className="card-soft overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-brand-line text-left text-[10px] uppercase tracking-wider text-brand-sub"><tr>{columns.map((c) => <th key={c.label} className="px-4 py-3">{c.label}</th>)}<th className="px-4 py-3" /></tr></thead>
          <tbody>
            {(data || []).map((row) => (
              <tr key={row.id} className="border-b border-brand-line/60" data-testid={`${testid}-row-${row.id}`}>
                {columns.map((c) => <td key={c.label} className="px-4 py-3">{c.render ? c.render(row) : row[c.k]}</td>)}
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button onClick={() => open(row)} className="p-2 text-brand-primary" data-testid={`${testid}-edit-${row.id}`}><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => del(row)} className="p-2 text-red-700" data-testid={`${testid}-delete-${row.id}`}><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && !data.length && <p className="p-6 text-sm text-brand-sub">Nothing here yet.</p>}
      </div>
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle className="font-serif text-2xl">{edit?.id ? "Edit" : "Add"} {title.toLowerCase()}</DialogTitle></DialogHeader>
          <form onSubmit={save} className="grid gap-3 sm:grid-cols-2" data-testid={`${testid}-form`}>
            {fields.map((x) => (
              <div key={x.k} className={x.type === "textarea" || x.type === "list" ? "sm:col-span-2" : ""}>
                {x.type === "bool" ? (
                  <label className="flex items-center gap-2 pt-6 text-sm"><input type="checkbox" checked={!!f[x.k]} onChange={(e) => setF({ ...f, [x.k]: e.target.checked })} data-testid={`${testid}-field-${x.k}`} />{x.label}</label>
                ) : (
                  <Field label={x.label}>
                    {x.type === "textarea" || x.type === "list" ? <Textarea rows={x.type === "list" ? 4 : 3} placeholder={x.type === "list" ? "One per line" : ""} value={f[x.k]} onChange={(e) => setF({ ...f, [x.k]: e.target.value })} data-testid={`${testid}-field-${x.k}`} />
                      : x.type === "select" ? <select className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm" value={f[x.k]} onChange={(e) => setF({ ...f, [x.k]: e.target.value })} data-testid={`${testid}-field-${x.k}`}>{x.options.map((o) => <option key={o}>{o}</option>)}</select>
                      : <Input required={x.required} type={x.type === "number" ? "number" : "text"} value={f[x.k]} onChange={(e) => setF({ ...f, [x.k]: e.target.value })} data-testid={`${testid}-field-${x.k}`} />}
                  </Field>
                )}
              </div>
            ))}
            <button className="btn-primary sm:col-span-2" data-testid={`${testid}-save`}>Save</button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
