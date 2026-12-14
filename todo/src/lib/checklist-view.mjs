function searchTerms(query) {
  return query.normalize("NFKC").toLowerCase().trim().split(/\s+/u).filter(Boolean);
}

function matchesTerms(text, terms) {
  const normalized = text.normalize("NFKC").toLowerCase();
  return terms.every((term) => normalized.includes(term));
}

export function shouldOpenCreateChecklist(search) {
  return new URLSearchParams(search).get("create") === "1";
}

export function shouldOpenChecklistBackup(search) {
  return new URLSearchParams(search).get("backup") === "1";
}

export function withoutCreateChecklistParam(url) {
  const next = new URL(url, "https://todo.sgao.cc/");
  next.searchParams.delete("create");
  return `${next.pathname}${next.search}${next.hash}`;
}

export function withoutChecklistActionParams(url) {
  const next = new URL(url, "https://todo.sgao.cc/");
  next.searchParams.delete("create");
  next.searchParams.delete("backup");
  return `${next.pathname}${next.search}${next.hash}`;
}

/** @template {{ title: string, description: string, items: Array<{ label: string }> }} T
 * @param {T[]} lists
 * @param {string} query
 * @returns {T[]}
 */
export function searchChecklists(lists, query) {
  const terms = searchTerms(query);
  return lists.filter((list) => matchesTerms(
    [list.title, list.description, ...list.items.map(({ label }) => label)].join("\n"),
    terms,
  ));
}

/** @template {{ label: string }} T
 * @param {T[]} items
 * @param {string} query
 * @returns {T[]}
 */
export function matchingChecklistItems(items, query) {
  const terms = searchTerms(query);
  return terms.length ? items.filter(({ label }) => matchesTerms(label, terms)) : [];
}

/** @template {{ id: string }} T
 * @param {T[]} items
 * @param {Set<string>} checkedIds
 * @param {"all" | "unchecked" | "checked"} filter
 * @returns {T[]}
 */
export function filterChecklistItems(items, checkedIds, filter) {
  return items.filter(({ id }) => filter === "all"
    || (filter === "checked" ? checkedIds.has(id) : !checkedIds.has(id)));
}

/** @param {Array<{ id: string }>} items
 * @param {Set<string>} checkedIds
 */
export function checklistProgress(items, checkedIds) {
  const completed = items.filter(({ id }) => checkedIds.has(id)).length;
  return { total: items.length, completed, remaining: items.length - completed };
}

/** @template {{ id: string, items: Array<{ id: string }> }} T
 * @param {T[]} lists
 * @param {Record<string, Set<string>>} checkedById
 * @param {"all" | "pending" | "completed"} status
 * @returns {T[]}
 */
export function filterChecklistsByStatus(lists, checkedById, status) {
  if (status === "all") return lists;
  return lists.filter((list) => {
    const progress = checklistProgress(list.items, checkedById[list.id] ?? new Set());
    if (status === "pending") return progress.remaining > 0;
    return progress.total > 0 && progress.remaining === 0;
  });
}

/** @param {Array<{ id: string, items: Array<{ id: string }> }>} lists
 * @param {Record<string, Set<string>>} checkedById
 */
export function summarizeChecklists(lists, checkedById) {
  let totalItems = 0;
  let completedItems = 0;
  let pendingLists = 0;
  let completedLists = 0;

  for (const list of lists) {
    const progress = checklistProgress(list.items, checkedById[list.id] ?? new Set());
    totalItems += progress.total;
    completedItems += progress.completed;
    if (progress.remaining > 0) pendingLists += 1;
    else if (progress.total > 0) completedLists += 1;
  }

  return {
    listCount: lists.length,
    totalItems,
    completedItems,
    remainingItems: totalItems - completedItems,
    pendingLists,
    completedLists,
  };
}

/** @param {string} pathname
 * @param {string} search
 * @param {string[]} knownDefaultSlugs
 */
export function resolveTodoRoute(pathname, search = "", knownDefaultSlugs = []) {
  const cleaned = pathname.replace(/\/+$/, "") || "/";
  if (cleaned === "/" || cleaned === "/index.html") {
    return { kind: "home", slug: "", isDefault: false };
  }
  if (cleaned === "/list" || cleaned === "/list.html") {
    const slug = new URLSearchParams(search).get("list")?.trim() ?? "";
    if (slug) return { kind: "list", slug, isDefault: knownDefaultSlugs.includes(slug) };
    return { kind: "home", slug: "", isDefault: false };
  }
  if (cleaned.startsWith("/lists/")) {
    const rawSlug = cleaned.slice("/lists/".length);
    try {
      const slug = decodeURIComponent(rawSlug).trim();
      if (slug && !slug.includes("/")) {
        return { kind: "list", slug, isDefault: false };
      }
    } catch {
      return { kind: "not-found", slug: "", isDefault: false };
    }
  }
  const singleSegment = cleaned.slice(1).replace(/\.html$/, "");
  if (singleSegment && !singleSegment.includes("/") && knownDefaultSlugs.includes(singleSegment)) {
    return { kind: "list", slug: singleSegment, isDefault: true };
  }
  return { kind: "not-found", slug: "", isDefault: false };
}

/** @param {string} text */
export function parseQuickItems(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•\d.)\s]+/, (prefix) => (/^[-*•]\s+/.test(prefix) ? "" : prefix)).trim())
    .filter(Boolean)
    .map((line) => line.slice(0, 100));
}
