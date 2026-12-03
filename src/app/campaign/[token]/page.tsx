import { CampaignPortal } from "@/components/public-portal/campaign-portal";
import { prisma } from "@/lib/db/prisma";
import { hashToken } from "@/lib/security/tokens";

export const dynamic = "force-dynamic";

export default async function CampaignPortalPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const campaign = await prisma.reportCampaign.findUnique({ where: { tokenHash: hashToken(token) } });
  return <CampaignPortal campaign={campaign} token={token} />;
}
