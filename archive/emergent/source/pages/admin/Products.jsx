import CrudPage from "./CrudPage";
import { npr } from "../../lib/api";

const CATS = ["Spa Equipment", "Massage Accessories", "Professional Spa Supplies", "Beauty & Wellness Products", "Training Materials", "Business Resources"];
const fields = [
  { k: "name", label: "Name *", required: true }, { k: "category", label: "Category", type: "select", options: CATS, default: CATS[0] },
  { k: "price_npr", label: "Price (NPR)", type: "number", default: 0 }, { k: "stock", label: "Stock", type: "number", default: 0 },
  { k: "sku", label: "SKU" }, { k: "image", label: "Image URL" },
  { k: "featured", label: "Featured", type: "bool", default: false }, { k: "published", label: "Published", type: "bool" },
  { k: "description", label: "Description", type: "textarea" },
];
const columns = [
  { label: "Product", render: (r) => <div className="flex items-center gap-3">{r.image && <img src={r.image} alt="" className="h-10 w-10 rounded object-cover" />}<div><div className="font-semibold">{r.name}</div><div className="text-xs text-brand-sub">{r.sku}</div></div></div> },
  { label: "Category", k: "category" }, { label: "Price", render: (r) => npr(r.price_npr) }, { label: "Stock", k: "stock" },
  { label: "Status", render: (r) => (r.published ? "Published" : "Hidden") },
];

export default function Products() {
  return <CrudPage title="Products" text="Manage the store catalogue. Prices are in NPR." endpoint="products" fields={fields} columns={columns} testid="products" />;
}
