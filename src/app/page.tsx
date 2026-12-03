import { CampaignPortal } from "@/components/public-portal/campaign-portal";
import { resolveRootCampaign } from "@/server/services/root-campaign";

export const dynamic = "force-dynamic";

/**
 * The main address shows the live annual report campaign, so printed QR codes and
 * emails that point at the bare domain keep working when a shared URL is regenerated.
 * Staff sign in at /login.
 */
export default async function HomePage() {
  const root = await resolveRootCampaign();
  return (
    <CampaignPortal
      campaign={root?.campaign ?? null}
      token={root?.token ?? null}
      unavailableMessage="The annual report is not available at the moment. Please check back later or contact The Magnum Ice Cream Company shareholder services."
    />
  );
}
