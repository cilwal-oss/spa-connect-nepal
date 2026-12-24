import CrudPage from "./CrudPage";
import { TRAINING_AUDIENCES } from "../../data/content";

const fields = [
  { k: "title", label: "Title *", required: true }, { k: "category", label: "Category" },
  { k: "audience", label: "Target audience", type: "select", options: TRAINING_AUDIENCES, default: TRAINING_AUDIENCES[0] },
  { k: "duration", label: "Duration" }, { k: "format", label: "Training format" }, { k: "eligibility", label: "Eligibility" },
  { k: "fee", label: "Fee (text, e.g. NPR 25,000 or On enquiry)", default: "On enquiry" },
  { k: "published", label: "Published on website", type: "bool" },
  { k: "summary", label: "Short summary", type: "textarea" }, { k: "description", label: "Full description", type: "textarea" },
  { k: "outcomes", label: "Learning outcomes", type: "list" },
];
const columns = [
  { label: "Course", render: (r) => <><div className="font-semibold">{r.title}</div><div className="text-xs text-brand-sub">{r.category}</div></> },
  { label: "Audience", k: "audience" }, { label: "Duration", k: "duration" }, { label: "Format", k: "format" },
  { label: "Status", render: (r) => (r.published ? "Published" : "Hidden") },
];

export default function Courses() {
  return <CrudPage title="Courses" text="Manage the training course catalogue shown on the Academy page." endpoint="courses" fields={fields} columns={columns} testid="courses" />;
}
