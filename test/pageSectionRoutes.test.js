import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextResponse } from "next/server";

const mockRequireApiPermission = vi.fn();
const mockPageFindUnique = vi.fn();
const mockTransaction = vi.fn();

vi.mock("@/lib/auth/rbac", () => ({
  PERMISSIONS: {
    PAGES_READ: "pages.read",
    SECTIONS_MANAGE: "sections.manage",
  },
  requireApiPermission: (...args) => mockRequireApiPermission(...args),
}));

vi.mock("@/lib/prisma", () => ({
  default: {
    page: {
      findUnique: (...args) => mockPageFindUnique(...args),
    },
    $transaction: (...args) => mockTransaction(...args),
  },
}));

vi.mock("@/lib/revisions", () => ({
  createContentRevision: vi.fn(),
}));

import { POST as createPageSection } from "@/app/api/admin/pages/[id]/sections/route";

describe("generic page section API guards", () => {
  beforeEach(() => {
    mockRequireApiPermission.mockReset();
    mockPageFindUnique.mockReset();
  });

  it("rejects unauthenticated or unauthorized section creation", async () => {
    mockRequireApiPermission.mockResolvedValue({
      user: null,
      errorResponse: NextResponse.json(
        { error: "You do not have permission." },
        { status: 403 }
      ),
    });

    const response = await createPageSection(
      new Request("http://localhost/api/test", {
        method: "POST",
        body: JSON.stringify({ sectionType: "ABOUT_US" }),
        headers: { "Content-Type": "application/json" },
      }),
      { params: { id: "page-1" } }
    );

    expect(response.status).toBe(403);
  });

  it("rejects unsupported section types before mutation", async () => {
    mockRequireApiPermission.mockResolvedValue({
      user: { id: "admin-1" },
      errorResponse: null,
    });
    mockPageFindUnique.mockResolvedValue({
      id: "page-1",
      title: "Test Page",
      slug: "test-page",
      template: "STANDARD",
      isHomepage: false,
      status: "DRAFT",
      sections: [],
    });

    const response = await createPageSection(
      new Request("http://localhost/api/test", {
        method: "POST",
        body: JSON.stringify({ sectionType: "UNKNOWN_TYPE" }),
        headers: { "Content-Type": "application/json" },
      }),
      { params: { id: "page-1" } }
    );

    expect(response.status).toBe(400);
  });

  it("rejects homepage generic section creation", async () => {
    mockRequireApiPermission.mockResolvedValue({
      user: { id: "admin-1" },
      errorResponse: null,
    });
    mockPageFindUnique.mockResolvedValue({
      id: "home",
      title: "Home",
      slug: "home",
      template: "HOME",
      isHomepage: true,
      status: "PUBLISHED",
      sections: [],
    });

    const response = await createPageSection(
      new Request("http://localhost/api/test", {
        method: "POST",
        body: JSON.stringify({ sectionType: "ABOUT_US" }),
        headers: { "Content-Type": "application/json" },
      }),
      { params: { id: "home" } }
    );

    expect(response.status).toBe(409);
  });
});
