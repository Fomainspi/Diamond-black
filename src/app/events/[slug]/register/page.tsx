import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getPrismaClient } from "@/lib/prisma";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import EventRegistrationForm from "./registration-form";

export const dynamic = "force-dynamic";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-PH", { dateStyle: "full", timeZone: "Asia/Manila" }).format(date);
}
function formatTime(date: Date) {
  return new Intl.DateTimeFormat("en-PH", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Manila" }).format(date);
}

export default async function EventRegisterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getPrismaClient().managedEvent.findUnique({ where: { slug } });
  if (!event || event.status !== "PUBLISHED") notFound();
  if (event.registrationUrl) redirect(event.registrationUrl);

  const dateLabel = formatDate(event.startsAt);
  const timeLabel = event.endsAt
    ? `${formatTime(event.startsAt)} – ${formatTime(event.endsAt)}`
    : formatTime(event.startsAt);

  return <>
    <SiteHeader />
    <main>
      <section className="page-hero"><div className="container">
        <span className="eyebrow">Event registration</span>
        <h1>{event.title}</h1>
        {event.summary && <p className="lead">{event.summary}</p>}
      </div></section>
      <section className="section"><div className="container registration-layout">
        <div>
          {event.imageUrl && <img src={event.imageUrl} alt={event.title} style={{ width: "100%", maxWidth: 560, height: "auto", marginBottom: 24 }} />}
          <span className="eyebrow">{dateLabel}</span>
          <h2>Reserve your place.</h2>
          <p className="lead">{timeLabel}{event.location ? ` · ${event.location}` : ""}</p>
          {event.venue && <p><strong>Venue:</strong> {event.venue}</p>}
          {event.description && <p>{event.description}</p>}
          <Link href="/events" className="admin-link">← Back to events</Link>
        </div>
        {event.registrationEnabled
          ? <EventRegistrationForm eventSlug={event.slug} eventTitle={event.title} />
          : <p className="admin-empty">Registration for this event is currently closed.</p>}
      </div></section>
    </main>
    <SiteFooter />
  </>;
}
