import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useFetch } from "../lib/api";
import { CtaBand } from "../components/common/Blocks";

export function Insights() {
  const { data } = useFetch("/articles");
  return (
    <div className="container-x py-20" data-testid="insights-page">
      <span className="pill-tag">Industry insights</span>
      <h1 className="h-display mt-6 max-w-3xl">Insights for wellness business leaders.</h1>
      <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {(data || []).map((a) => (
          <Link key={a.id} to={`/insights/${a.slug}`} className="group" data-testid={`article-card-${a.slug}`}>
            <div className="overflow-hidden rounded-2xl"><img src={a.image} alt="" className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105" /></div>
            <div className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-bronze">{a.category} · {a.read_time}</div>
            <h2 className="mt-2 text-2xl leading-snug group-hover:text-brand-primary">{a.title}</h2>
            <p className="mt-2 text-sm text-brand-sub">{a.excerpt}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Insights;

export function ArticleDetail() {
  const { slug } = useParams();
  const { data: a, error } = useFetch(`/articles/${slug}`);
  if (error) return <div className="container-x py-24">Article not found.</div>;
  if (!a) return <div className="container-x py-24 text-brand-sub">Loading…</div>;
  return (
    <article data-testid="article-page">
      <div className="container-x max-w-3xl py-16">
        <Link to="/insights" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-primary"><ArrowLeft className="h-4 w-4" />All insights</Link>
        <div className="mt-8 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-bronze">{a.category} · {a.read_time}</div>
        <h1 className="h-display mt-3" data-testid="article-title">{a.title}</h1>
        <p className="mt-5 font-serif text-xl italic text-brand-ink/70">{a.excerpt}</p>
        <img src={a.image} alt="" className="mt-10 aspect-[16/9] w-full rounded-2xl object-cover" />
        <div className="mt-10 space-y-5 text-[17px] leading-[1.8] text-brand-ink/85">{a.body.map((p, i) => <p key={i}>{p}</p>)}</div>
      </div>
      <CtaBand title="Want advice specific to your business?" to="/assessment" label="Take the Free Assessment" />
    </article>
  );
}
