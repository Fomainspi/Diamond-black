import Link from "next/link";
import { notFound } from "next/navigation";
import { getPrismaClient } from "@/lib/prisma";
import { saveNewsletterDraft, sendNewsletterCampaign, sendNewsletterTest } from "../actions";

const starterHtml = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Diamond Black Newsletter</title></head>
<body style="margin:0;background:#f4f1e9;font-family:Arial,sans-serif;color:#171717">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f1e9;padding:32px 12px"><tr><td align="center">
    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff">
      <tr><td style="background:#090909;padding:28px 32px;color:#ffffff;font-size:20px;font-weight:bold;letter-spacing:3px">DIAMOND <span style="color:#d6b66e">BLACK</span></td></tr>
      <tr><td style="padding:36px 32px"><p style="color:#a27d32;text-transform:uppercase;letter-spacing:2px;font-size:12px">Company Newsletter</p><h1 style="font-size:28px">Your headline goes here</h1><p style="font-size:16px;line-height:1.7">Replace this text with your newsletter content. You can add links, announcements, events and business updates.</p><p style="font-size:14px;line-height:1.7">Thank you for staying connected with Diamond Black Corporation.</p></td></tr>
      <tr><td style="background:#090909;color:#c8c0ae;padding:22px 32px;font-size:12px;line-height:1.6">Diamond Black Corporation · Philippines<br>You are receiving this email because you subscribed to our newsletter. Use the unsubscribe link automatically added by Mailchimp to stop receiving updates.</td></tr>
    </table>
  </td></tr></table>
</body></html>`;

export default async function NewsletterEditor({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const item = id === "new" ? null : await getPrismaClient().newsletterCampaign.findUnique({ where: { id } });
  if (id !== "new" && !item) notFound();
  const locked = item?.status === "SENT" || item?.status === "SENDING";
  const html = item?.htmlContent ?? starterHtml;
  return <>
    <div className="admin-toolbar"><div><span className="eyebrow">Communications · Newsletter</span><h1>{item ? "Edit newsletter" : "Create newsletter"}</h1><p className="admin-muted">Save a draft first. Nothing is emailed until you explicitly send it.</p></div><Link className="admin-link" href="/admin/newsletter">← Campaigns and audience</Link></div>
    {query.notice === "test-sent" && <p className="admin-pill" role="status">Test email submitted to Mailchimp.</p>}
    {locked && <p className="admin-pill">This campaign is {item?.status.toLowerCase()} and cannot be edited. {item?.status === "SENDING" ? "Check Mailchimp campaign activity before taking any further action; do not retry blindly." : ""}</p>}
    <form className="admin-form" action={saveNewsletterDraft}>
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="admin-form-grid">
        <label>Internal campaign name<input name="title" required minLength={3} maxLength={200} defaultValue={item?.title ?? ""} disabled={locked} placeholder="December company updates" /></label>
        <label>Email subject line<input name="subject" required minLength={3} maxLength={200} defaultValue={item?.subject ?? ""} disabled={locked} placeholder="News and opportunities from Diamond Black" /></label>
        <label>Sender name<input name="fromName" required minLength={2} maxLength={100} defaultValue={item?.fromName ?? "Diamond Black Corporation"} disabled={locked} /></label>
        <label>Reply-to email<input name="replyTo" type="email" required maxLength={254} defaultValue={item?.replyTo ?? ""} disabled={locked} placeholder="Your verified reply-to email" /></label>
        <label className="admin-wide">Email HTML content<textarea name="htmlContent" required minLength={20} maxLength={150000} rows={22} defaultValue={html} disabled={locked} spellCheck={false} /></label>
      </div>
      {!locked && <button className="admin-button" type="submit">Save draft</button>}
    </form>
    <section className="admin-panel">
      <div className="admin-toolbar"><div><h2>Preview</h2><p className="admin-muted">This is a browser preview of the HTML content. Mailchimp adds its unsubscribe footer when sending.</p></div></div>
      <iframe title="Newsletter email preview" srcDoc={html} sandbox="" style={{ width: "100%", height: 620, background: "#fff", border: "1px solid #51452d" }} />
    </section>
    {item && !locked && <>
      <section className="admin-panel">
        <h2>Send a test email</h2>
        <p className="admin-muted">Save your latest changes first. Enter up to five test addresses separated by commas. Test sends do not go to the audience.</p>
        <form action={sendNewsletterTest} className="admin-actions">
          <input type="hidden" name="id" value={item.id} />
          <input name="testEmails" type="text" required placeholder="you@example.com, reviewer@example.com" aria-label="Test email addresses" style={{ minWidth: 300, flex: 1 }} />
          <button className="admin-button admin-button-secondary" type="submit">Send test</button>
        </form>
      </section>
      <section className="admin-panel">
        <h2>Send to the Mailchimp audience</h2>
        <p className="admin-muted">This sends the campaign to the configured Mailchimp audience. Confirm the sender identity, subject and preview before proceeding. This action cannot be undone.</p>
        <form action={sendNewsletterCampaign} className="admin-form">
          <input type="hidden" name="id" value={item.id} />
          <label className="admin-check"><input type="checkbox" name="confirmSend" required /> I have reviewed this newsletter and explicitly authorize sending it to the full subscribed audience.</label>
          <button className="admin-button" type="submit">Send newsletter to audience</button>
        </form>
      </section>
    </>}
    {item?.status === "SENT" && <section className="admin-panel"><h2>Delivery record</h2><p>Sent at: {item.sentAt?.toLocaleString() ?? "Recorded as sent"}</p><p className="admin-muted">Mailchimp campaign ID: {item.mailchimpCampaignId}</p></section>}
  </>;
}
