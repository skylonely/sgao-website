import { useCallback, useEffect, useMemo, useState, type MouseEvent } from "react";
import {
  AccountDialog,
  BackupDialog,
  CreateChecklistDialog,
  EditChecklistDialog,
  TrashDialog,
} from "./components/Dialogs";
import { DetailPage } from "./components/DetailPage";
import { HomePage } from "./components/HomePage";
import { TopStatusBanner } from "./components/PwaBanner";
import { Topbar } from "./components/Topbar";
import {
  initializeAccountSync,
  scheduleAccountSync,
  TODO_DATA_CHANGED_EVENT,
  useAccountState,
} from "./lib/account-sync";
import {
  checklistHref,
  cleanupExpiredTrash,
  defaultLists,
  defaultSlugs,
  moveChecklistToTrash,
  newChecklist,
  permanentlyDeleteChecklist,
  readAllChecklists,
  readCheckedMap,
  readChecklists,
  readTrashedChecklists,
  restoreTrashedChecklist,
  totalItemCount,
  writeChecklists,
  type Checklist,
} from "./lib/checklist-store";
import {
  resolveTodoRoute,
  shouldOpenChecklistBackup,
  shouldOpenCreateChecklist,
  withoutChecklistActionParams,
} from "./lib/checklist-view.mjs";
import { usePwaState } from "./lib/pwa";

type Theme = "light" | "dark";

function readInitialTheme(): Theme {
  if (typeof document !== "undefined" && document.documentElement.dataset.theme === "dark") {
    return "dark";
  }
  return "light";
}

function applyTheme(theme: Theme, persist: boolean) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "dark" ? "#101625" : "#f6f8fc");
  if (persist) {
    try {
      localStorage.setItem("sgao.todo.theme", theme);
    } catch {
      // Optional theme preference.
    }
  }
}

export function App() {
  const account = useAccountState();
  const pwa = usePwaState();

  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const [locationState, setLocationState] = useState(() => ({
    pathname: window.location.pathname,
    search: window.location.search,
  }));
  const [checklists, setChecklists] = useState<Checklist[]>(() => readChecklists());
  const [trashedChecklists, setTrashedChecklists] = useState<Checklist[]>(() => readTrashedChecklists());
  const [checkedById, setCheckedById] = useState<Record<string, Set<string>>>(() => readCheckedMap(readChecklists()));
  const [createOpen, setCreateOpen] = useState(() =>
    !shouldOpenChecklistBackup(window.location.search) && shouldOpenCreateChecklist(window.location.search),
  );
  const [backupOpen, setBackupOpen] = useState(() => shouldOpenChecklistBackup(window.location.search));
  const [trashOpen, setTrashOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [editingChecklist, setEditingChecklist] = useState<Checklist | null>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("edit") !== "1") return null;
    const initialRoute = resolveTodoRoute(window.location.pathname, window.location.search, defaultSlugs());
    if (initialRoute.kind !== "list") return null;
    return readChecklists().find((candidate) => candidate.slug === initialRoute.slug) ?? null;
  });
  const [autoFocusQuickAdd, setAutoFocusQuickAdd] = useState(false);
  const [toast, setToast] = useState("");

  const knownDefaults = useMemo(() => defaultSlugs(), []);

  const route = useMemo(
    () => resolveTodoRoute(locationState.pathname, locationState.search, knownDefaults),
    [locationState.pathname, locationState.search, knownDefaults],
  );

  const activeChecklist = useMemo(() => {
    if (route.kind !== "list") return null;
    return checklists.find((candidate) => candidate.slug === route.slug) ?? null;
  }, [route, checklists]);

  const missingDefaults = useMemo(
    () =>
      defaultLists().filter(
        (defaultList) =>
          !checklists.some(({ id }) => id === defaultList.id)
          && !trashedChecklists.some(({ id }) => id === defaultList.id),
      ),
    [checklists, trashedChecklists],
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshData = useCallback(() => {
    const active = readChecklists();
    setChecklists(active);
    setTrashedChecklists(readTrashedChecklists());
    setCheckedById(readCheckedMap(active));
  }, []);

  const navigate = useCallback((to: string, options?: { focusQuickAdd?: boolean }) => {
    const target = new URL(to, window.location.origin);
    const wantsEdit = target.searchParams.get("edit") === "1";
    if (wantsEdit) target.searchParams.delete("edit");
    const nextUrl = `${target.pathname}${target.search}${target.hash}`;
    window.history.pushState(null, "", nextUrl);
    setLocationState({ pathname: target.pathname, search: target.search });
    setAutoFocusQuickAdd(Boolean(options?.focusQuickAdd));
    if (wantsEdit) {
      const targetRoute = resolveTodoRoute(target.pathname, target.search, knownDefaults);
      if (targetRoute.kind === "list") {
        const found = readChecklists().find((candidate) => candidate.slug === targetRoute.slug) ?? null;
        setEditingChecklist(found);
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [knownDefaults]);

  useEffect(() => {
    const onPopState = () => {
      setLocationState({ pathname: window.location.pathname, search: window.location.search });
      setAutoFocusQuickAdd(false);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = (event: MediaQueryListEvent) => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem("sgao.todo.theme");
      } catch {
        saved = null;
      }
      if (!saved) {
        const next: Theme = event.matches ? "dark" : "light";
        setTheme(next);
        applyTheme(next, false);
      }
    };
    media.addEventListener("change", onSystemChange);
    return () => media.removeEventListener("change", onSystemChange);
  }, []);

  useEffect(() => {
    const openBackupFromLink = shouldOpenChecklistBackup(window.location.search);
    const openCreateFromLink = shouldOpenCreateChecklist(window.location.search);
    const currentParams = new URLSearchParams(window.location.search);
    const openEditFromLink = currentParams.get("edit") === "1";

    if (openBackupFromLink || openCreateFromLink || openEditFromLink) {
      const stripped = new URL(withoutChecklistActionParams(window.location.href), window.location.origin);
      stripped.searchParams.delete("edit");
      const cleaned = `${stripped.pathname}${stripped.search}${stripped.hash}`;
      window.history.replaceState(window.history.state, "", cleaned);
    }

    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key.startsWith("sgao.todo.")) refreshData();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(TODO_DATA_CHANGED_EVENT, refreshData);

    void (async () => {
      await initializeAccountSync();
      if (cleanupExpiredTrash() > 0) scheduleAccountSync();
      refreshData();
    })();

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(TODO_DATA_CHANGED_EVENT, refreshData);
    };
  }, [refreshData]);

  useEffect(() => {
    if (route.kind === "home") {
      document.title = "SGAO Todo · 我的清单";
    }
  }, [route.kind]);

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next, true);
  };

  const handleNavigateHome = (event?: MouseEvent<HTMLAnchorElement>) => {
    if (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
    }
    navigate("/");
  };

  const handleCreateChecklist = (title: string, description: string, initialItems: string[]) => {
    const created = newChecklist(title, description, readAllChecklists(), initialItems);
    const next = [...checklists, created];
    writeChecklists(next);
    scheduleAccountSync();
    refreshData();
    setCreateOpen(false);
    navigate(checklistHref(created), { focusQuickAdd: initialItems.length === 0 });
    showToast(`已创建“${created.title}”`);
  };

  const handleSaveChecklist = (updated: Checklist) => {
    const lists = readChecklists();
    const index = lists.findIndex(({ id }) => id === updated.id);
    if (index === -1) return;
    lists[index] = updated;
    writeChecklists(lists);
    scheduleAccountSync();
    refreshData();
  };

  const handleReorderChecklists = (next: Checklist[], message: string) => {
    writeChecklists(next);
    scheduleAccountSync();
    refreshData();
    showToast(message);
  };

  const handleDeleteChecklist = (checklist: Checklist) => {
    if (!window.confirm(`把“${checklist.title}”移入回收站吗？30 天内可以恢复。`)) return;
    moveChecklistToTrash(checklist.id);
    scheduleAccountSync();
    refreshData();
    setEditingChecklist(null);
    if (route.kind === "list" && activeChecklist?.id === checklist.id) {
      navigate("/");
    }
    showToast(`“${checklist.title}”已移入回收站`);
  };

  const handleRestoreChecklist = (checklist: Checklist) => {
    restoreTrashedChecklist(checklist.id);
    scheduleAccountSync();
    refreshData();
    showToast(`已恢复“${checklist.title}”`);
  };

  const handlePermanentDelete = (checklist: Checklist) => {
    if (!window.confirm(`确定永久删除“${checklist.title}”吗？此操作无法撤销。`)) return;
    permanentlyDeleteChecklist(checklist.id);
    scheduleAccountSync();
    refreshData();
    showToast(`已永久删除“${checklist.title}”`);
  };

  const handleRestoreDefaults = () => {
    const next = [...checklists, ...missingDefaults];
    writeChecklists(next);
    scheduleAccountSync();
    refreshData();
    showToast("已恢复默认清单");
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">跳到主要内容</a>

      <Topbar
        isHome={route.kind === "home"}
        theme={theme}
        account={account}
        onNavigateHome={handleNavigateHome}
        onToggleTheme={toggleTheme}
        onOpenAccount={() => setAccountOpen(true)}
      />

      <TopStatusBanner account={account} pwa={pwa} />

      <main id="main-content" className="app-main" tabIndex={-1}>
        {route.kind === "home" ? (
          <HomePage
            checklists={checklists}
            checkedById={checkedById}
            trashedCount={trashedChecklists.length}
            missingDefaultsCount={missingDefaults.length}
            onNavigate={(path) => navigate(path)}
            onReorder={handleReorderChecklists}
            onDelete={handleDeleteChecklist}
            onOpenCreate={() => setCreateOpen(true)}
            onOpenBackup={() => setBackupOpen(true)}
            onOpenTrash={() => setTrashOpen(true)}
            onRestoreDefaults={handleRestoreDefaults}
          />
        ) : route.kind === "list" ? (
          <DetailPage
            key={activeChecklist?.id ?? "missing"}
            checklist={activeChecklist}
            checkedIds={activeChecklist ? (checkedById[activeChecklist.id] ?? new Set()) : new Set()}
            account={account}
            autoFocusQuickAdd={autoFocusQuickAdd}
            onNavigateHome={() => navigate("/")}
            onSaveChecklist={handleSaveChecklist}
            onOpenBulkEdit={() => activeChecklist && setEditingChecklist(activeChecklist)}
            onDeleteChecklist={handleDeleteChecklist}
            onCheckedChanged={refreshData}
          />
        ) : (
          <section className="detail-wrap">
            <div className="empty-state">
              <h3>页面不存在</h3>
              <p>没有找到这个地址，返回清单首页看看吧。</p>
              <button className="btn btn--primary" type="button" onClick={() => navigate("/")}>
                返回清单首页
              </button>
            </div>
          </section>
        )}
      </main>

      <footer className="page-footer">
        <span>SGAO Todo · 一项一项，轻松完成</span>
        <div className="page-footer__links">
          <a href="https://sgao.cc" rel="noopener">主站</a>
          <a href="https://tools.sgao.cc" rel="noopener">工具箱</a>
          <a href="https://notes.sgao.cc" rel="noopener">随手记</a>
          <a href="https://docs.sgao.cc" rel="noopener">知识库</a>
          <a href="https://travel.sgao.cc" rel="noopener">旅行站</a>
          <a href="https://img.sgao.cc/admin/" rel="noopener">图片中心</a>
        </div>
      </footer>

      {createOpen && (
        <CreateChecklistDialog
          open={createOpen}
          currentListCount={readAllChecklists().length}
          currentTotalItems={totalItemCount()}
          onClose={() => setCreateOpen(false)}
          onCreate={handleCreateChecklist}
        />
      )}

      {editingChecklist && (
        <EditChecklistDialog
          key={editingChecklist.id}
          checklist={editingChecklist}
          onClose={() => setEditingChecklist(null)}
          onSave={(updated) => {
            handleSaveChecklist(updated);
            setEditingChecklist(null);
            showToast("清单修改已保存");
          }}
          onDelete={() => handleDeleteChecklist(editingChecklist)}
        />
      )}

      {backupOpen && (
        <BackupDialog
          open={backupOpen}
          onClose={() => setBackupOpen(false)}
          onImported={() => {
            scheduleAccountSync();
            refreshData();
          }}
        />
      )}

      <TrashDialog
        open={trashOpen}
        trashed={trashedChecklists}
        onClose={() => setTrashOpen(false)}
        onRestore={handleRestoreChecklist}
        onPermanentDelete={handlePermanentDelete}
      />

      <AccountDialog
        open={accountOpen}
        account={account}
        onClose={() => setAccountOpen(false)}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
