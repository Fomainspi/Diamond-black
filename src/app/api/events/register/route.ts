import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { getPrismaClient } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const rateLimit = new Map<string, { count: number; resetAt: number }>();

function json(message: string, status: number) { return NextResponse.json({ message }, { status }); }
function isRateLimited(key: string) {
  const now = Date.now();
  for (const [storedKey, entry] of rateLimit) if (entry.resetAt <= now) rateLimit.delete(storedKey);
  const entry = rateLimit.get(key);
  if (!entry || entry.resetAt <= now) { rateLimit.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS }); return false; }
  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX_REQUESTS;
}
function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}
function text(value: unknown, max: number) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function dateTime(date: Date) {
  return new Intl.DateTimeFormat("en-PH", { dateStyle: "full", timeStyle: "short", timeZone: "Asia/Manila" }).format(date);
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host")?.split(",")[0].trim() || request.headers.get("host");
  if (!origin || !host) return json("This request could not be verified. Please refresh the page and try again.", 403);
  try { if (new URL(origin).host !== host) return json("This request could not be verified. Please refresh the page and try again.", 403); }
  catch { return json("This request could not be verified. Please refresh the page and try again.", 403); }
  if (Number(request.headers.get("content-length") ?? "0") > 8192) return json("The request is too large.", 413);
  const clientKey = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown-client";
  if (isRateLimited(clientKey)) return json("Too many attempts. Please wait a little before trying again.", 429);

  let body: unknown;
  try { body = await request.json(); } catch { return json("Please submit a valid form.", 400); }
  if (!body || typeof body !== "object") return json("Please submit a valid form.", 400);
  const data = body as Record<string, unknown>;
  if (text(data.companyWebsite, 200)) return json("Thank you. Your registration has been received.", 200);

  const eventSlug = text(data.eventSlug, 180);
  const fullName = text(data.fullName, 120);
  const email = text(data.email, 254).toLowerCase();
  const phone = text(data.phone, 40);
  const company = text(data.company, 160);
  const guests = text(data.guests, 2);
  const consent = data.consent === true;
  if (!eventSlug || !fullName || !email || !phone || !guests || !consent)
    return json("Please complete all required fields and accept the contact consent.", 400);
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) return json("Please enter a valid email address.", 400);
  if (!["1", "2", "3", "4"].includes(guests)) return json("Please select a valid number of attendees.", 400);

  const prisma = getPrismaClient();
  const event = await prisma.managedEvent.findUnique({ where: { slug: eventSlug } });
  if (!event || event.status !== "PUBLISHED") return json("This event is unavailable for registration.", 404);
  if (!event.registrationEnabled) return json("Registration for this event is closed.", 409);
  if (event.registrationUrl) return json("This event uses an external registration page.", 409);

  let registration;
  try {
    registration = await prisma.eventRegistration.create({ data: {
      fullName, email, phone, company: company || null, guests: Number(guests), consent, eventName: event.title,
    } });
  } catch (error) {
    console.error("Event registration database save failed:", error);
    return json("We couldn't save your registration right now. Please try again later.", 503);
  }

  const mailHost = process.env.MAIL_HOST, mailPort = Number(process.env.MAIL_PORT ?? "465");
  const mailUser = process.env.MAIL_USER, mailPassword = process.env.MAIL_PASSWORD;
  const fromAddress = process.env.MAIL_FROM_ADDRESS || mailUser;
  const fromName = process.env.MAIL_FROM_NAME || "Diamond Black Corporation";
  const notificationAddress = process.env.EVENT_NOTIFICATION_EMAIL || mailUser;
  const smtp = mailHost && mailUser && mailPassword && fromAddress && notificationAddress
    ? nodemailer.createTransport({ host: mailHost, port: mailPort, secure: mailPort === 465, auth: { user: mailUser, pass: mailPassword }, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000 })
    : null;

  const safe = {
    name: escapeHtml(fullName), email: escapeHtml(email), phone: escapeHtml(phone),
    company: escapeHtml(company || "Not provided"), guests: escapeHtml(guests),
    title: escapeHtml(event.title), venue: escapeHtml(event.venue || "To be announced"),
    location: escapeHtml(event.location || "To be announced"),
    date: escapeHtml(dateTime(event.startsAt)),
    end: event.endsAt ? escapeHtml(dateTime(event.endsAt)) : "",
  };
  const schedule = safe.end ? `${safe.date} – ${safe.end}` : safe.date;
  const details = `<p><strong>Event:</strong> ${safe.title}</p><p><strong>Date:</strong> ${schedule}</p><p><strong>Venue:</strong> ${safe.venue}</p><p><strong>Location:</strong> ${safe.location}</p>`;
  const participantHtml = `<!doctype html><html><body style="font-family:Arial,sans-serif;background:#0a0a0a;color:#f5f5f5;padding:32px"><div style="max-width:640px;margin:auto"><h1>Diamond Black Corporation</h1><p>Dear ${safe.name},</p><p>Thank you for registering for <strong>${safe.title}</strong>. We have received your registration.</p><div style="border:1px solid #c7a75b;padding:20px">${details}<p>Attendees: ${safe.guests}</p></div><p>Best regards,<br>Diamond Black Corporation</p></div></body></html>`;
  const notificationHtml = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#222"><h2>New registration: ${safe.title}</h2>${details}<table cellpadding="8"><tr><td>Full name</td><td>${safe.name}</td></tr><tr><td>Email</td><td>${safe.email}</td></tr><tr><td>Phone</td><td>${safe.phone}</td></tr><tr><td>Company</td><td>${safe.company}</td></tr><tr><td>Attendees</td><td>${safe.guests}</td></tr></table></body></html>`;

  let confirmationEmail: "SENT" | "FAILED" = "FAILED";
  let notificationEmailStatus: "SENT" | "FAILED" = "FAILED";
  let emailError: string | null = null;
  if (smtp) {
    try {
      await smtp.sendMail({ from: `"${fromName}" <${fromAddress}>`, to: email, replyTo: fromAddress,
        subject: `Registration received | ${event.title}`, html: participantHtml,
        text: `Dear ${fullName}, your registration for ${event.title} has been received.\n${dateTime(event.startsAt)}\n${event.venue || ""} · ${event.location || ""}\nAttendees: ${guests}\nDiamond Black Corporation` });
      confirmationEmail = "SENT";
    } catch (error) { console.error("Participant confirmation email failed:", error); emailError = "Participant confirmation email failed."; }
    try {
      await smtp.sendMail({ from: `"${fromName}" <${fromAddress}>`, to: notificationAddress, replyTo: email,
        subject: `New registration | ${event.title} | ${fullName}`, html: notificationHtml,
        text: `New registration for ${event.title}\nDate: ${dateTime(event.startsAt)}\nVenue: ${event.venue || ""}\nLocation: ${event.location || ""}\nName: ${fullName}\nEmail: ${email}\nPhone: ${phone}\nCompany: ${company || "Not provided"}\nAttendees: ${guests}` });
      notificationEmailStatus = "SENT";
    } catch (error) { console.error("Admin notification email failed:", error); emailError = emailError ? `${emailError} Admin notification email failed.` : "Admin notification email failed."; }
  } else {
    emailError = "SMTP configuration is incomplete.";
    console.error("Registration emails were not attempted because SMTP configuration is incomplete.");
  }

  try {
    await prisma.eventRegistration.update({ where: { id: registration.id }, data: {
      confirmationEmail, notificationEmail: notificationEmailStatus, emailError,
    } });
  } catch (error) { console.error("Could not update registration email statuses:", error); }

  return json(confirmationEmail === "SENT" && notificationEmailStatus === "SENT"
    ? "Registration received. A confirmation email has been sent."
    : "Your registration has been received, but email delivery may be delayed.", 200);
}
