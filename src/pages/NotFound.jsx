import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container-x py-32 text-center" data-testid="not-found-page">
      <div className="font-serif text-7xl text-brand-primary">404</div>
      <p className="mt-4 text-brand-sub">This page could not be found.</p>
      <Link to="/" className="btn-primary mt-8">Back to home</Link>
    </div>
  );
}
