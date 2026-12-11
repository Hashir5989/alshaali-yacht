import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextResponse } from "next/server";

const mockRequireApiPermission = vi.fn();
const mockPageFindUnique = vi.fn();
const mockTransaction = vi.fn();
const mockCreateContentRevision = vi.fn();
const mockPageSectionFindMany = vi.fn();
const mockPageSectionUpdate = vi.fn();
const mockPageUpdate = vi.fn();
const mockRevalidateCmsPageTag = vi.fn();
const mockRevalidateHomepageTags = vi.fn();
const mockRevalidateSiteChromeTags = vi.fn();

vi.mock("@/lib/auth/rbac", () => ({
  PERMISSIONS: { PAGES_PUBLISH: "pages.publish" },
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
  createContentRevision: (...args) => mockCreateContentRevision(...args),
}));

vi.mock("@/lib/cms/revalidate", () => ({
  revalidateCmsPageTag: (...args) => mockRevalidateCmsPageTag(...args),
  revalidateHomepageTags: (...args) => mockRevalidateHomepageTags(...args),
  revalidateSiteChromeTags: (...args) => mockRevalidateSiteChromeTags(...args),
}));

vi.mock("@/lib/cms/homepage", () => ({
  HOMEPAGE_CACHE_TAGS: { HOMEPAGE: "homepage" },
}));

vi.mock("@/lib/cms/site", () => ({
  SITE_CACHE_TAGS: { NAVIGATION: "navigation" },
}));

import { POST as publishPage } from "@/app/api/admin/pages/[id]/publish/route";

function createTransactionMock(sections = []) {
  const tx = {
    contentRevision: {
      findFirst: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockResolvedValue({}),
    },
    pageSection: {
      findMany: mockPageSectionFindMany,
      update: mockPageSectionUpdate,
    },
    page: {
      update: mockPageUpdate,
    },
  };
  mockPageSectionFindMany.mockResolvedValue(sections);
  mockPageSectionUpdate.mockResolvedValue({});
  mockPageUpdate.mockImplementation(({ data }) =>
    Promise.resolve({ id: "page-1", slug: "about", ...data })
  );
  mockTransaction.mockImplementation((callback) => callback(tx));
  return tx;
}

function publishRequest() {
  return new Request("http://localhost/api/admin/pages/page-1/publish", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
}

describe("generic page publishing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireApiPermission.mockResolvedValue({
      user: { id: "admin-1" },
      errorResponse: null,
    });
    mockPageFindUnique.mockResolvedValue({
      id: "page-1",
      title: "About Us",
      slug: "about",
      template: "STANDARD",
      isHomepage: false,
      status: "PUBLISHED",
    });
    mockCreateContentRevision.mockResolvedValue({});
  });

  it("snapshots and publishes every generic section draft", async () => {
    const draftData = {
      layout: "HERO",
      title: "Updated About page",
    };
    const tx = createTransactionMock([
      {
        id: "section-1",
        pageId: "page-1",
        sectionKey: "intro",
        sectionType: "ABOUT_EDITORIAL",
        sortOrder: 0,
        isEnabled: true,
        status: "PUBLISHED",
        draftData,
        publishedData: { layout: "HERO", title: "Existing live title" },
        publishedAt: null,
      },
    ]);

    const response = await publishPage(publishRequest(), {
      params: { id: "page-1" },
    });

    expect(response.status).toBe(200);
    expect(mockCreateContentRevision).toHaveBeenCalledTimes(2);
    expect(mockPageSectionUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "section-1" },
        data: expect.objectContaining({
          status: "PUBLISHED",
          publishedData: draftData,
          updatedById: "admin-1",
        }),
      })
    );
    expect(tx.page.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: "PUBLISHED" }),
      })
    );
    expect(mockRevalidateCmsPageTag).toHaveBeenCalledWith("about");
  });

  it("rejects invalid drafts before creating revisions or publishing", async () => {
    createTransactionMock([
      {
        id: "section-1",
        pageId: "page-1",
        sectionKey: "intro",
        sectionType: "ABOUT_EDITORIAL",
        sortOrder: 0,
        isEnabled: true,
        status: "PUBLISHED",
        draftData: { layout: "HERO", title: "" },
        publishedData: { layout: "HERO", title: "Existing live title" },
      },
    ]);

    const response = await publishPage(publishRequest(), {
      params: { id: "page-1" },
    });
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toContain("invalid draft content");
    expect(mockCreateContentRevision).not.toHaveBeenCalled();
    expect(mockPageSectionUpdate).not.toHaveBeenCalled();
    expect(mockPageUpdate).not.toHaveBeenCalled();
  });

  it("preserves the separate homepage publishing path", async () => {
    mockPageFindUnique.mockResolvedValue({
      id: "page-1",
      title: "Home",
      slug: "home",
      template: "HOME",
      isHomepage: true,
      status: "PUBLISHED",
    });
    const tx = createTransactionMock([]);

    const response = await publishPage(publishRequest(), {
      params: { id: "page-1" },
    });

    expect(response.status).toBe(200);
    expect(mockPageSectionFindMany).not.toHaveBeenCalled();
    expect(mockPageSectionUpdate).not.toHaveBeenCalled();
    expect(mockCreateContentRevision).toHaveBeenCalledTimes(1);
    expect(tx.page.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: "PUBLISHED" }),
      })
    );
    expect(mockRevalidateHomepageTags).toHaveBeenCalledWith(["homepage"]);
  });

  it("checks page-publish permission before reading the page", async () => {
    mockRequireApiPermission.mockResolvedValue({
      user: null,
      errorResponse: NextResponse.json(
        { error: "You do not have permission." },
        { status: 403 }
      ),
    });

    const response = await publishPage(publishRequest(), {
      params: { id: "page-1" },
    });

    expect(response.status).toBe(403);
    expect(mockPageFindUnique).not.toHaveBeenCalled();
  });
});
