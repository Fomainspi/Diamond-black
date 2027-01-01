"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin, writeAudit } from "@/lib/auth";
import { getPrismaClient } from "@/lib/prisma";
import {
  createMailchimpCampaign,
  sendMailchimpCampaign,
  sendMailchimpTest,
  updateMailchimpCampaignContent,
} from "@/lib/mailchimp";

const campaignSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(3).max(200),
  subject: z.string().trim().min(3).max(200),
  fromName: z.string().trim().min(2).max(100),
  replyTo: z.string().trim().email().max(254),
  htmlContent: z.string().min(20).max(150000),
});

async function getOrCreateRemoteCampaign(item: {
  id: string;
  title: string;
  subject: string;
  fromName: string;
  replyTo: string;
  htmlContent: string;
  mailchimpCampaignId: string | null;
}) {
  const db = getPrismaClient();
  let remoteId = item.mailchimpCampaignId;
  if (!remoteId) {
    const remote = await createMailchimpCampaign(item);
    remoteId = remote.id;
    await db.newsletterCampaign.update({ where: { id: item.id }, data: { mailchimpCampaignId: remoteId } });
  }
  await updateMailchimpCampaignContent(remoteId, item.htmlContent);
  return remoteId;
}

export async function saveNewsletterDraft(fd: FormData) {
  const admin = await requireAdmin();
  const parsed = campaignSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) throw new Error("Please complete all newsletter fields. Check the subject, sender email and HTML content.");
  const { id, ...data } = parsed.data;
  const db = getPrismaClient();
  const existing = id ? await db.newsletterCampaign.findUnique({ where: { id } }) : null;
  if (id && !existing) throw new Error("Newsletter draft not found.");
  if (existing?.status === "SENT" || existing?.status === "SENDING") throw new Error("A newsletter that is sending or has been sent cannot be edited.");
  const item = existing
    ? await db.newsletterCampaign.update({ where: { id }, data: { ...data, status: "DRAFT" } })
    : await db.newsletterCampaign.create({ data: { ...data, status: "DRAFT" } });
  await writeAudit(admin.id, existing ? "newsletter.draft.update" : "newsletter.draft.create", "NewsletterCampaign", item.id);
  revalidatePath("/admin/newsletter");
  redirect(`/admin/newsletter/${item.id}`);
}

export async function sendNewsletterTest(fd: FormData) {
  const admin = await requireAdmin();
  const id = String(fd.get("id") || "");
  const testEmails = String(fd.get("testEmails") || "").split(",").map((value) => value.trim().toLowerCase()).filter(Boolean);
  if (!id || !testEmails.length || testEmails.length > 5 || testEmails.some((email) => !z.string().email().safeParse(email).success)) {
    throw new Error("Enter between one and five valid test email addresses, separated by commas.");
  }
  const db = getPrismaClient();
  const item = await db.newsletterCampaign.findUnique({ where: { id } });
  if (!item || item.status === "SENT" || item.status === "SENDING") throw new Error("This newsletter cannot be test-sent.");
  const remoteId = await getOrCreateRemoteCampaign(item);
  await sendMailchimpTest(remoteId, testEmails);
  await db.newsletterCampaign.update({ where: { id }, data: { status: "TESTED" } });
  await writeAudit(admin.id, "newsletter.test.send", "NewsletterCampaign", id, { recipientCount: testEmails.length });
  revalidatePath("/admin/newsletter");
  revalidatePath(`/admin/newsletter/${id}`);
  redirect(`/admin/newsletter/${id}?notice=test-sent`);
}

export async function sendNewsletterCampaign(fd: FormData) {
  const admin = await requireAdmin();
  const id = String(fd.get("id") || "");
  const confirmation = fd.get("confirmSend") === "on";
  if (!id || !confirmation) throw new Error("Explicit confirmation is required before sending to the full Mailchimp audience.");
  const db = getPrismaClient();
  const item = await db.newsletterCampaign.findUnique({ where: { id } });
  if (!item || item.status === "SENT" || item.status === "SENDING") throw new Error("This newsletter cannot be sent. Check its current status.");
  const remoteId = await getOrCreateRemoteCampaign(item);
  await db.newsletterCampaign.update({ where: { id }, data: { status: "SENDING" } });
  await writeAudit(admin.id, "newsletter.send.started", "NewsletterCampaign", id, { mailchimpCampaignId: remoteId });
  await sendMailchimpCampaign(remoteId);
  await db.newsletterCampaign.update({ where: { id }, data: { status: "SENT", sentAt: new Date() } });
  await writeAudit(admin.id, "newsletter.send.completed", "NewsletterCampaign", id);
  revalidatePath("/admin/newsletter");
  revalidatePath(`/admin/newsletter/${id}`);
  redirect("/admin/newsletter?notice=sent");
}
