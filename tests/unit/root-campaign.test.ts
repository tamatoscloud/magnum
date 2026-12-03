import { beforeEach, describe, expect, it, vi } from "vitest";

const { findFirst } = vi.hoisted(() => ({ findFirst: vi.fn() }));
vi.mock("@/lib/db/prisma", () => ({ prisma: { reportCampaign: { findFirst } } }));

import { findRootCampaign } from "@/server/services/root-campaign";

describe("root campaign", () => {
  beforeEach(() => findFirst.mockReset());

  it("serves the most recently activated live campaign that has a shared token", async () => {
    findFirst.mockResolvedValue({ id: "c1" });
    const now = new Date("2026-12-03T10:00:00Z");
    await expect(findRootCampaign(now)).resolves.toEqual({ id: "c1" });
    expect(findFirst).toHaveBeenCalledWith({
      where: {
        status: "ACTIVE",
        tokenCiphertext: { not: null },
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      orderBy: [{ activatedAt: "desc" }, { createdAt: "desc" }],
    });
  });

  it("returns null when no campaign is live", async () => {
    findFirst.mockResolvedValue(null);
    await expect(findRootCampaign()).resolves.toBeNull();
  });
});
