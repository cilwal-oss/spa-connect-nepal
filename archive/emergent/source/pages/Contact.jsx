import { useSearchParams } from "react-router-dom";
import { MapPin, MessageCircle, Mail } from "lucide-react";
import EnquiryForm from "../components/common/EnquiryForm";
import { CONTACT } from "../data/content";

const TYPES = { contact: "General enquiry", partnership: "Strategic partnership", hr_services: "HR services" };

export default function Contact() {
  const [params, setParams] = useSearchParams();
  const type = TYPES[params.get("type")] ? params.get("type") : "contact";
  return (
    <div className="container-x grid gap-14 py-20 lg:grid-cols-[0.9fr_1.1fr]" data-testid="contact-page">
      <div>
        <span className="pill-tag">Contact</span>
        <h1 className="h-display mt-6">Let's grow together.</h1>
        <p className="lead-text mt-5 max-w-md">Whether you are opening a new spa, improving an existing one or looking for a partner, we'd love to hear from you.</p>
        <ul className="mt-10 space-y-5 text-sm">
          <li className="flex gap-3"><MapPin className="h-5 w-5 text-brand-primary" />{CONTACT.address}</li>
          <li className="flex gap-3"><MessageCircle className="h-5 w-5 text-brand-primary" />WhatsApp: {CONTACT.whatsapp}</li>
          <li className="flex gap-3"><Mail className="h-5 w-5 text-brand-primary" />{CONTACT.email}</li>
        </ul>
      </div>
      <div className="card-soft p-6 sm:p-10">
        <div className="mb-8 flex flex-wrap gap-2">
          {Object.entries(TYPES).map(([k, v]) => (
            <button key={k} onClick={() => setParams({ type: k })} data-testid={`contact-type-${k}`}
              className={`rounded-full px-4 py-2 text-xs font-semibold ${type === k ? "bg-brand-primary text-white" : "bg-brand-sand text-brand-ink"}`}>{v}</button>
          ))}
        </div>
        <EnquiryForm key={type} source={type} testid="contact" submitLabel="Send Message" />
      </div>
    </div>
  );
}
