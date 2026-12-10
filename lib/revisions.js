/**
 * Transactional ContentRevision snapshot helper.
 * Always called inside `prisma.$transaction` before mutating content.
 */
export async function createContentRevision(
  tx,
  {
    entityType,
    entityId,
    pageId = null,
    pageSectionId = null,
    navigationItemId = null,
    websiteSettingId = null,
    journalArticleId = null,
    testimonialId = null,
    yachtCategoryId = null,
    yachtId = null,
    snapshot,
    changeNote = null,
    createdById = null,
  }
) {
  const latest = await tx.contentRevision.findFirst({
    where: { entityType, entityId },
    orderBy: { version: "desc" },
    select: { version: true },
  });

  const nextVersion = (latest?.version || 0) + 1;

  return tx.contentRevision.create({
    data: {
      entityType,
      entityId,
      pageId,
      pageSectionId,
      navigationItemId,
      websiteSettingId,
      journalArticleId,
      testimonialId,
      yachtCategoryId,
      yachtId,
      version: nextVersion,
      snapshot,
      changeNote,
      createdById,
    },
  });
}
