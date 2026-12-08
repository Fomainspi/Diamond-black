import Link from "next/link";
import { getPrismaClient } from "@/lib/prisma";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const dynamic = "force-dynamic";
export const metadata = { title: "Events", description: "Explore published Diamond Black Corporation events and professional networking opportunities." };

export default async function EventsPage() {
  const now = new Date();
  const [upcoming, past] = await Promise.all([
    getPrismaClient().managedEvent.findMany({ where: { status: "PUBLISHED", startsAt: { gte: now } }, orderBy: { startsAt: "asc" } }),
    getPrismaClient().managedEvent.findMany({ where: { status: "PUBLISHED", startsAt: { lt: now } }, orderBy: { startsAt: "desc" }, take: 12 }),
  ]);
  const card = (e: typeof upcoming[number]) => <article className="editorial-card" key={e.id} id={e.slug}>
    {e.imageUrl && <img src={e.imageUrl} alt={e.title} />}
    <span className="eyebrow">{new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" }).format(e.startsAt)}</span>
    <h2>{e.title}</h2>{e.summary && <p className="lead">{e.summary}</p>}<p>{e.description}</p>
    {(e.venue || e.location) && <p>{[e.venue, e.location].filter(Boolean).join(" · ")}</p>}
    {e.registrationEnabled && (e.registrationUrl ? <a className="button" href={e.registrationUrl}>Register</a> : <Link className="button" href={`/events/${e.slug}/register`}>Register</Link>)}
  </article>;
  return <><SiteHeader /><main>
    <section className="page-hero"><div className="container"><span className="eyebrow">Meet · Connect · Collaborate</span><h1>Events that bring business communities together.</h1><p className="lead">Discover published Diamond Black events, networking sessions and business gatherings.</p></div></section>
    <section className="section"><div className="container"><div className="section-heading"><span className="eyebrow">On the calendar</span><h2>Upcoming events</h2></div>{upcoming.length ? <div className="editorial-grid">{upcoming.map(card)}</div> : <p className="muted-copy">No upcoming public events are currently published. Please check back for announcements.</p>}</div></section>
    {past.length > 0 && <section className="section section-soft"><div className="container"><div className="section-heading"><span className="eyebrow">From our community</span><h2>Past events</h2></div><div className="editorial-grid">{past.map(card)}</div></div></section>}
  </main><SiteFooter /></>;
}
