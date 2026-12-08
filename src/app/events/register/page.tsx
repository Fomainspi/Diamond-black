import { notFound, redirect } from "next/navigation";
import { getPrismaClient } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function LegacyRegisterPage() {
  const event = await getPrismaClient().managedEvent.findFirst({
    where: { title: { contains: "100 People", mode: "insensitive" }, status: "PUBLISHED" },
    orderBy: { startsAt: "desc" },
  });
  if (!event) notFound();
  redirect(`/events/${event.slug}/register`);
}
