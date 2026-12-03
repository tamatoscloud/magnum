import { prisma } from "@/lib/db/prisma";
import { getEnv } from "@/lib/env";
import { decryptToken } from "@/lib/security/tokens";

/**
 * The campaign served at the site's main address ("/"). It is the most recently
 * activated campaign that is ACTIVE, not expired and has a shared token. Printed QR
 * codes and emails point at the main address, so regenerating a campaign's shared
 * URL never breaks them: the main address always follows the live campaign.
 */
export async function findRootCampaign(now = new Date()) {
  return prisma.reportCampaign.findFirst({
    where: {
      status: "ACTIVE",
      tokenCiphertext: { not: null },
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    orderBy: [{ activatedAt: "desc" }, { createdAt: "desc" }],
  });
}

/** The root campaign together with its raw shared token, needed by the verify form. */
export async function resolveRootCampaign(now = new Date()) {
  const campaign = await findRootCampaign(now);
  if (!campaign?.tokenCiphertext) return null;
  try {
    const token = decryptToken(campaign.tokenCiphertext, getEnv().tokenEncryptionKey);
    return { campaign, token };
  } catch {
    return null;
  }
}

/** The public main address, e.g. https://annualreport.magnumicecream.pk/ */
export function rootPublicUrl(): string {
  const base = getEnv().APP_BASE_URL;
  return base.endsWith("/") ? base : `${base}/`;
}
