CREATE TABLE "NewsletterCampaign" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "subject" TEXT NOT NULL,
  "fromName" TEXT NOT NULL,
  "replyTo" TEXT NOT NULL,
  "htmlContent" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'DRAFT',
  "mailchimpCampaignId" TEXT,
  "sentAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "NewsletterCampaign_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "NewsletterCampaign_mailchimpCampaignId_key" ON "NewsletterCampaign"("mailchimpCampaignId");
CREATE INDEX "NewsletterCampaign_status_updatedAt_idx" ON "NewsletterCampaign"("status","updatedAt");
