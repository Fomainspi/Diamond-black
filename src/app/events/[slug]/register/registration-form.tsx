"use client";

import { FormEvent, useState } from "react";

const fields = [
  ["fullName", "Full name", "text"],
  ["email", "Email address", "email"],
  ["phone", "Phone number", "tel"],
  ["company", "Company / Organization", "text"],
];

export default function EventRegistrationForm({ eventSlug, eventTitle }: { eventSlug: string; eventTitle: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setStatus("sending");
    setMessage("");
    const form = new FormData(formElement);

    try {
      const response = await fetch("/api/events/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventSlug,
          fullName: form.get("fullName"),
          email: form.get("email"),
          phone: form.get("phone"),
          company: form.get("company"),
          guests: form.get("guests"),
          consent: form.get("consent") === "on",
          companyWebsite: form.get("companyWebsite"),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "We couldn't complete your registration.");
      setStatus("success");
      setMessage(data.message || "Your registration has been received.");
      formElement.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "We couldn't complete your registration.");
    }
  }

  return <form className="registration-form" onSubmit={handleSubmit}>
    <h2>{eventTitle}</h2>
    {fields.map(([id, label, type]) => <label key={id} htmlFor={id}>{label}<input id={id} name={id} type={type} required={id !== "company"} /></label>)}
    <label htmlFor="guests">Number of attendees<select id="guests" name="guests" defaultValue="1"><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option></select></label>
    <label className="checkbox-label"><input id="consent" name="consent" type="checkbox" required /> I agree to be contacted about this event.</label>
    <label aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>Website<input name="companyWebsite" tabIndex={-1} autoComplete="off" /></label>
    <button className="button" type="submit" disabled={status === "sending"}>{status === "sending" ? "Submitting..." : "Register for the Event"}</button>
    {message && <p role="status" aria-live="polite">{message}</p>}
  </form>;
}
