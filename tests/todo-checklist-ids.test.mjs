import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
import {
  checklistProgress,
  filterChecklistItems,
  filterChecklistsByStatus,
  matchingChecklistItems,
  parseQuickItems,
  resolveTodoRoute,
  searchChecklists,
  shouldOpenChecklistBackup,
  shouldOpenCreateChecklist,
  summarizeChecklists,
  withoutChecklistActionParams,
  withoutCreateChecklistParam,
} from "../todo/src/lib/checklist-view.mjs";

const registryPath = new URL("../todo/checklists.json", import.meta.url);
const buildDirectory = new URL("../todo/dist/", import.meta.url);
const workerPath = new URL("../todo/worker.ts", import.meta.url);
const wranglerPath = new URL("../wrangler.todo.jsonc", import.meta.url);
const accountSyncPath = new URL("../todo/src/lib/account-sync.ts", import.meta.url);
const checklistStorePath = new URL("../todo/src/lib/checklist-store.ts", import.meta.url);
const checklistBackupPath = new URL("../todo/src/lib/checklist-backup.ts", import.meta.url);
const pwaPath = new URL("../todo/src/lib/pwa.ts", import.meta.url);
const anonymousSyncPath = new URL("../todo/src/lib/anonymous-sync.ts", import.meta.url);
const homePagePath = new URL("../todo/src/components/HomePage.tsx", import.meta.url);
const detailPagePath = new URL("../todo/src/components/DetailPage.tsx", import.meta.url);
const dialogsPath = new URL("../todo/src/components/Dialogs.tsx", import.meta.url);
const pwaBannerPath = new URL("../todo/src/components/PwaBanner.tsx", import.meta.url);
const appPath = new URL("../todo/src/App.tsx", import.meta.url);
const manifestPath = new URL("../todo/public/manifest.webmanifest", import.meta.url);

async function checklists() {
  return JSON.parse(await readFile(registryPath, "utf8"));
}

const searchFixtures = [
  { id: "travel", title: "出行清单", description: "出发前确认", items: [{ id: "passport", label: "身份证" }, { id: "cable", label: "USB 数据线" }] },
  { id: "home", title: "家中准备", description: "照顾猫咪", items: [{ id: "food", label: "猫粮" }, { id: "water", label: "猫水" }] },
  { id: "work", title: "工作清单", description: "整理文件", items: [] },
];

test("checklist search matches titles, descriptions, and items without reordering", () => {
  const original = JSON.stringify(searchFixtures);
  assert.deepEqual(searchChecklists(searchFixtures, "清单").map(({ id }) => id), ["travel", "work"]);
  assert.deepEqual(searchChecklists(searchFixtures, "猫咪").map(({ id }) => id), ["home"]);
  assert.deepEqual(searchChecklists(searchFixtures, "身份证").map(({ id }) => id), ["travel"]);
  assert.deepEqual(searchChecklists(searchFixtures, " 出行   身份证 ").map(({ id }) => id), ["travel"]);
  assert.deepEqual(searchChecklists(searchFixtures, "ｕｓｂ").map(({ id }) => id), ["travel"]);
  assert.deepEqual(searchChecklists(searchFixtures, "   "), searchFixtures);
  assert.deepEqual(searchChecklists(searchFixtures, "不存在"), []);
  assert.deepEqual(searchChecklists(searchFixtures, "[.*]"), []);
  assert.equal(JSON.stringify(searchFixtures), original);
});

test("search previews include matching items only", () => {
  assert.deepEqual(matchingChecklistItems(searchFixtures[0].items, "usb"), [searchFixtures[0].items[1]]);
  assert.deepEqual(matchingChecklistItems(searchFixtures[0].items, "出行"), []);
  assert.deepEqual(matchingChecklistItems(searchFixtures[0].items, ""), []);
});

test("status filters and summary aggregate progress across lists", () => {
  const checkedById = {
    travel: new Set(["passport"]),
    home: new Set(["food", "water"]),
    work: new Set(),
  };
  assert.deepEqual(filterChecklistsByStatus(searchFixtures, checkedById, "all").map(({ id }) => id), ["travel", "home", "work"]);
  assert.deepEqual(filterChecklistsByStatus(searchFixtures, checkedById, "pending").map(({ id }) => id), ["travel"]);
  assert.deepEqual(filterChecklistsByStatus(searchFixtures, checkedById, "completed").map(({ id }) => id), ["home"]);
  assert.deepEqual(summarizeChecklists(searchFixtures, checkedById), {
    listCount: 3,
    totalItems: 4,
    completedItems: 3,
    remainingItems: 1,
    pendingLists: 1,
    completedLists: 1,
  });
});

test("SPA route resolver handles home, default lists, custom lists, legacy /list, and unknown paths", () => {
  assert.deepEqual(resolveTodoRoute("/", "", ["travel"]), { kind: "home", slug: "", isDefault: false });
  assert.deepEqual(resolveTodoRoute("/travel", "", ["travel"]), { kind: "list", slug: "travel", isDefault: true });
  assert.deepEqual(resolveTodoRoute("/travel/", "", ["travel"]), { kind: "list", slug: "travel", isDefault: true });
  assert.deepEqual(resolveTodoRoute("/lists/camping", "", ["travel"]), { kind: "list", slug: "camping", isDefault: false });
  assert.deepEqual(resolveTodoRoute("/list", "?list=camping", ["travel"]), { kind: "list", slug: "camping", isDefault: false });
  assert.deepEqual(resolveTodoRoute("/unknown/path", "", ["travel"]), { kind: "not-found", slug: "", isDefault: false });
});

test("quick item parser splits multiline input and strips markdown bullet prefixes", () => {
  assert.deepEqual(parseQuickItems("- 身份证\n* 充电宝\n\n  剃须刀  "), ["身份证", "充电宝", "剃须刀"]);
  assert.deepEqual(parseQuickItems("   \n  "), []);
});

test("create-list deep link opens once and preserves unrelated URL state", () => {
  assert.equal(shouldOpenCreateChecklist("?create=1"), true);
  assert.equal(shouldOpenCreateChecklist("?create=0"), false);
  assert.equal(shouldOpenCreateChecklist("?other=1"), false);
  assert.equal(
    withoutCreateChecklistParam("https://todo.sgao.cc/?create=1&source=workbench#lists"),
    "/?source=workbench#lists",
  );
});

test("backup-center deep link opens once and removes all one-time Todo actions", () => {
  assert.equal(shouldOpenChecklistBackup("?backup=1"), true);
  assert.equal(shouldOpenChecklistBackup("?backup=0"), false);
  assert.equal(shouldOpenChecklistBackup("?other=1"), false);
  assert.equal(
    withoutChecklistActionParams("https://todo.sgao.cc/?backup=1&create=1&source=workbench#lists"),
    "/?source=workbench#lists",
  );
});

test("completion filters preserve item order and react to check changes", () => {
  const items = searchFixtures[0].items;
  const checkedIds = new Set(["passport", "deleted-item"]);
  assert.deepEqual(filterChecklistItems(items, checkedIds, "all"), items);
  assert.deepEqual(filterChecklistItems(items, checkedIds, "checked"), [items[0]]);
  assert.deepEqual(filterChecklistItems(items, checkedIds, "unchecked"), [items[1]]);
  assert.deepEqual(checklistProgress(items, checkedIds), { total: 2, completed: 1, remaining: 1 });
  checkedIds.add("cable");
  assert.deepEqual(filterChecklistItems(items, checkedIds, "unchecked"), []);
  assert.deepEqual(checklistProgress(items, checkedIds), { total: 2, completed: 2, remaining: 0 });
  checkedIds.delete("passport");
  assert.deepEqual(filterChecklistItems(items, checkedIds, "unchecked"), [items[0]]);
  assert.deepEqual(checklistProgress([], checkedIds), { total: 0, completed: 0, remaining: 0 });
});

test("search, deep links, inline quick-add, and completion controls are wired into the todo SPA", async () => {
  const [app, home, detail] = await Promise.all([
    readFile(appPath, "utf8"),
    readFile(homePagePath, "utf8"),
    readFile(detailPagePath, "utf8"),
  ]);
  assert.match(home, /searchChecklists/);
  assert.match(home, /filterChecklistsByStatus/);
  assert.match(home, /没有找到匹配的清单/);
  assert.match(app, /shouldOpenCreateChecklist\(window\.location\.search\)/);
  assert.match(app, /shouldOpenChecklistBackup\(window\.location\.search\)/);
  assert.match(app, /withoutChecklistActionParams\(window\.location\.href\)/);
  assert.match(detail, /handleQuickAdd/);
  assert.match(detail, /data-checklist-id=\{item\.id\}/);
  assert.match(detail, /aria-pressed=\{itemFilter === "all"\}/);
  assert.match(detail, /checklistProgress/);
  assert.match(detail, /查看全部项目/);
});

test("todo registry has unique list routes and API IDs", async () => {
  const lists = await checklists();
  const slugs = lists.map(({ slug }) => slug);
  const ids = lists.map(({ id }) => id);

  assert.ok(lists.length > 0, "expected at least one checklist");
  assert.ok(slugs.every((slug) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)), "invalid checklist slug");
  assert.ok(ids.every((id) => /^[a-z0-9][a-z0-9_-]{0,79}$/.test(id)), "invalid checklist API ID");
  assert.equal(new Set(slugs).size, slugs.length, "checklist slugs must be unique");
  assert.equal(new Set(ids).size, ids.length, "checklist API IDs must be unique");
});

test("todo checklist items have unique stable IDs", async () => {
  const lists = await checklists();

  for (const list of lists) {
    const itemIds = list.items.map(({ id }) => id);

    assert.ok(list.items.length > 0, `${list.slug} must have at least one item`);
    assert.ok(list.items.every(({ label }) => typeof label === "string" && label.trim()), `${list.slug} has an empty label`);
    assert.ok(itemIds.every((id) => /^[a-z0-9][a-z0-9_-]{0,79}$/.test(id)), `${list.slug} has an invalid item ID`);
    assert.equal(new Set(itemIds).size, itemIds.length, `${list.slug} item IDs must be unique`);
  }
});

test("todo SPA build outputs index.html, hero artwork, favicon, and worker SPA config", async () => {
  await Promise.all([
    access(new URL("index.html", buildDirectory)),
    access(new URL("favicon.svg", buildDirectory)),
    access(new URL("hero-scenery.jpg", buildDirectory)),
  ]);
  const [indexHtml, worker, wrangler] = await Promise.all([
    readFile(new URL("index.html", buildDirectory), "utf8"),
    readFile(workerPath, "utf8"),
    readFile(wranglerPath, "utf8"),
  ]);

  assert.match(indexHtml, /SGAO Todo/);
  assert.match(indexHtml, /sgao\.todo\.theme/);
  assert.match(worker, /\/api\/v1\/checklists\//);
  assert.match(wrangler, /"\.\/todo\/dist"/);
  assert.match(wrangler, /"single-page-application"/);
});

test("account sync detects and presents revision conflicts", async () => {
  const [accountSync, dialogs, banner] = await Promise.all([
    readFile(accountSyncPath, "utf8"),
    readFile(dialogsPath, "utf8"),
    readFile(pwaBannerPath, "utf8"),
  ]);

  assert.match(accountSync, /revision: currentRevision/);
  assert.match(accountSync, /response\.status === 409/);
  assert.match(accountSync, /useRemoteConflictVersion/);
  assert.match(accountSync, /keepLocalConflictVersion/);
  assert.match(dialogs, /使用云端/);
  assert.match(dialogs, /保留本机/);
  assert.match(dialogs, /上次同步/);
  assert.match(banner, /使用云端/);
  assert.match(banner, /保留本机/);
});

test("deleted checklists use a synchronized 30-day recycle bin", async () => {
  const [store, dialogs, accountSync] = await Promise.all([
    readFile(checklistStorePath, "utf8"),
    readFile(dialogsPath, "utf8"),
    readFile(accountSyncPath, "utf8"),
  ]);

  assert.match(store, /TRASH_RETENTION_MS = 30 \* 24 \* 60 \* 60 \* 1000/);
  assert.match(store, /moveChecklistToTrash/);
  assert.match(store, /restoreTrashedChecklist/);
  assert.match(store, /permanentlyDeleteChecklist/);
  assert.match(dialogs, /恢复/);
  assert.match(dialogs, /永久删除/);
  assert.match(accountSync, /deletedAt: list\.deletedAt \?\? null/);
});

test("todo backups validate and restore lists, checks, and trash", async () => {
  const [backup, dialogs] = await Promise.all([
    readFile(checklistBackupPath, "utf8"),
    readFile(dialogsPath, "utf8"),
  ]);

  assert.match(backup, /BACKUP_FORMAT = "sgao-todo-backup"/);
  assert.match(backup, /BACKUP_VERSION = 1/);
  assert.match(backup, /checkedItemIds/);
  assert.match(backup, /ImportMode = "merge" \| "replace"/);
  assert.match(backup, /MAX_BACKUP_BYTES/);
  assert.match(dialogs, /下载备份/);
  assert.match(dialogs, /合并导入/);
  assert.match(dialogs, /覆盖导入/);
});

test("checklists and checklist items support persistent reordering", async () => {
  const [store, home, detail, dialogs] = await Promise.all([
    readFile(checklistStorePath, "utf8"),
    readFile(homePagePath, "utf8"),
    readFile(detailPagePath, "utf8"),
    readFile(dialogsPath, "utf8"),
  ]);

  assert.match(store, /export function reorderEntries/);
  assert.match(home, /handleDragStart/);
  assert.match(home, /moveChecklist\(index, -1\)/);
  assert.match(home, /moveChecklist\(index, 1\)/);
  assert.match(detail, /handleItemDragStart/);
  assert.match(detail, /moveItem\(index, -1\)/);
  assert.match(detail, /moveItem\(index, 1\)/);
  assert.match(dialogs, /moveDraftItem\(index, -1\)/);
  assert.match(dialogs, /moveDraftItem\(index, 1\)/);
});

test("todo is installable and caches the app for offline use", async () => {
  await Promise.all([
    access(new URL("manifest.webmanifest", buildDirectory)),
    access(new URL("icons/todo-192.png", buildDirectory)),
    access(new URL("icons/todo-512.png", buildDirectory)),
  ]);

  const [manifestText, pwa, pwaBanner, serviceWorker] = await Promise.all([
    readFile(manifestPath, "utf8"),
    readFile(pwaPath, "utf8"),
    readFile(pwaBannerPath, "utf8"),
    readFile(new URL("sw.js", buildDirectory), "utf8"),
  ]);
  const manifest = JSON.parse(manifestText);

  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "/");
  assert.ok(manifest.icons.some(({ sizes }) => sizes === "192x192"));
  assert.ok(manifest.icons.some(({ sizes }) => sizes === "512x512"));
  assert.match(pwa, /navigator\.serviceWorker\.register\("\/sw\.js"/);
  assert.match(pwaBanner, /立即更新/);
  assert.match(serviceWorker, /PRECACHE_URLS/);
  assert.match(serviceWorker, /SKIP_WAITING/);
  assert.match(serviceWorker, /pathname\.startsWith\("\/api\/"\)/);
});

test("offline checklist edits are queued and resume when online", async () => {
  const [accountSync, anonymousSync] = await Promise.all([
    readFile(accountSyncPath, "utf8"),
    readFile(anonymousSyncPath, "utf8"),
  ]);

  assert.match(accountSync, /ACCOUNT_SYNC_CACHE_KEY/);
  assert.match(accountSync, /pending: pendingLocalChanges/);
  assert.match(accountSync, /addEventListener\("online"/);
  assert.match(accountSync, /联网后自动同步/);
  assert.match(anonymousSync, /ANONYMOUS_QUEUE_KEY/);
  assert.match(anonymousSync, /queueAnonymousCheck/);
  assert.match(anonymousSync, /flushAnonymousChecks/);
});
