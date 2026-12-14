import { useEffect, useMemo, useRef, useState, type DragEvent, type MouseEvent } from "react";
import {
  checklistHref,
  reorderEntries,
  type Checklist,
} from "../lib/checklist-store";
import {
  checklistProgress,
  filterChecklistsByStatus,
  matchingChecklistItems,
  searchChecklists,
  summarizeChecklists,
} from "../lib/checklist-view.mjs";
import {
  ArchiveIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  CheckCircleIcon,
  CheckSquareIcon,
  CircleIcon,
  CloseIcon,
  EditIcon,
  GridIcon,
  GripIcon,
  LayersIcon,
  ListIcon,
  LuggageIcon,
  PlusIcon,
  RotateCcwIcon,
  SearchIcon,
  SparkleListIcon,
  TrashIcon,
} from "./Icons";

type StatusFilter = "all" | "pending" | "completed";
type ViewMode = "grid" | "list";

const CARD_TONES = ["blue", "teal", "violet", "amber", "rose", "indigo"] as const;

function toneForChecklist(checklist: Checklist, index: number): (typeof CARD_TONES)[number] {
  if (checklist.slug === "travel") return "blue";
  let hash = index;
  for (let i = 0; i < checklist.id.length; i += 1) {
    hash = (hash * 31 + checklist.id.charCodeAt(i)) >>> 0;
  }
  return CARD_TONES[hash % CARD_TONES.length];
}

type HomePageProps = {
  checklists: Checklist[];
  checkedById: Record<string, Set<string>>;
  trashedCount: number;
  missingDefaultsCount: number;
  onNavigate: (path: string) => void;
  onReorder: (next: Checklist[], message: string) => void;
  onDelete: (checklist: Checklist) => void;
  onOpenCreate: () => void;
  onOpenBackup: () => void;
  onOpenTrash: () => void;
  onRestoreDefaults: () => void;
};

export function HomePage({
  checklists,
  checkedById,
  trashedCount,
  missingDefaultsCount,
  onNavigate,
  onReorder,
  onDelete,
  onOpenCreate,
  onOpenBackup,
  onOpenTrash,
  onRestoreDefaults,
}: HomePageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    try {
      return localStorage.getItem("sgao.todo.view") === "list" ? "list" : "grid";
    } catch {
      return "grid";
    }
  });
  const [draggedId, setDraggedId] = useState("");
  const [sortMessage, setSortMessage] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const searching = searchQuery.trim().length > 0;
  const filtering = searching || statusFilter !== "all";

  const summary = useMemo(
    () => summarizeChecklists(checklists, checkedById),
    [checklists, checkedById],
  );

  const visibleChecklists = useMemo(() => {
    const byStatus = filterChecklistsByStatus(checklists, checkedById, statusFilter);
    return searching ? searchChecklists(byStatus, searchQuery) : byStatus;
  }, [checklists, checkedById, statusFilter, searching, searchQuery]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (document.querySelector(".dialog-backdrop")) return;
      event.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const changeViewMode = (mode: ViewMode) => {
    setViewMode(mode);
    try {
      localStorage.setItem("sgao.todo.view", mode);
    } catch {
      // Optional view preference.
    }
  };

  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onNavigate(path);
  };

  const moveChecklist = (index: number, offset: number) => {
    if (filtering) return;
    const targetIndex = index + offset;
    if (targetIndex < 0 || targetIndex >= checklists.length) return;
    const moved = checklists[index];
    const next = reorderEntries(checklists, index, targetIndex);
    const msg = `“${moved.title}”已移到第 ${targetIndex + 1} 位。`;
    setSortMessage(msg);
    onReorder(next, msg);
  };

  const handleDragStart = (event: DragEvent, checklistId: string) => {
    if (filtering) {
      event.preventDefault();
      return;
    }
    setDraggedId(checklistId);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", checklistId);
  };

  const handleDrop = (event: DragEvent, targetId: string) => {
    event.preventDefault();
    if (filtering) return;
    const sourceId = draggedId || event.dataTransfer.getData("text/plain");
    setDraggedId("");
    if (!sourceId || sourceId === targetId) return;
    const sourceIndex = checklists.findIndex(({ id }) => id === sourceId);
    const targetIndex = checklists.findIndex(({ id }) => id === targetId);
    if (sourceIndex === -1 || targetIndex === -1) return;
    const moved = checklists[sourceIndex];
    const next = reorderEntries(checklists, sourceIndex, targetIndex);
    const msg = `“${moved.title}”已移到第 ${targetIndex + 1} 位。`;
    setSortMessage(msg);
    onReorder(next, msg);
  };

  const introText = summary.listCount === 0
    ? "每件事各归其位，一项一项轻松完成"
    : summary.totalItems === 0
      ? `共 ${summary.listCount} 张清单 · 等待添加第一项`
      : summary.remainingItems === 0
        ? `共 ${summary.listCount} 张清单 · 全部 ${summary.totalItems} 项已完成`
        : `共 ${summary.listCount} 张清单 · 剩余 ${summary.remainingItems} / ${summary.totalItems} 项待完成`;

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero__inner">
          <h1>我的清单</h1>
          <p className="home-hero__subtitle">{introText}</p>
          <form
            className="directory-search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              if (searching && visibleChecklists.length > 0) {
                onNavigate(checklistHref(visibleChecklists[0]));
              }
            }}
          >
            <SearchIcon />
            <label className="sr-only" htmlFor="todo-search-input">
              搜索清单名称、说明或项目
            </label>
            <input
              ref={searchInputRef}
              id="todo-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setSearchQuery("");
              }}
              placeholder="搜索清单名称、说明或待办项目…"
              autoComplete="off"
            />
            {searching ? (
              <button
                type="button"
                className="directory-search__clear"
                aria-label="清空搜索"
                onClick={() => setSearchQuery("")}
              >
                <CloseIcon />
              </button>
            ) : (
              <kbd aria-hidden="true">/</kbd>
            )}
          </form>
        </div>
      </section>

      <section className="directory-wrap">
        <div className="directory-controls">
          <div className="directory-filters" role="group" aria-label="按状态筛选清单">
            <button
              className="directory-filter"
              type="button"
              aria-pressed={statusFilter === "all"}
              onClick={() => setStatusFilter("all")}
            >
              <LayersIcon />
              <span>全部</span>
              <em>{summary.listCount}</em>
            </button>
            <button
              className="directory-filter"
              type="button"
              aria-pressed={statusFilter === "pending"}
              onClick={() => setStatusFilter("pending")}
            >
              <CircleIcon />
              <span>有待办</span>
              <em>{summary.pendingLists}</em>
            </button>
            <button
              className="directory-filter"
              type="button"
              aria-pressed={statusFilter === "completed"}
              onClick={() => setStatusFilter("completed")}
            >
              <CheckCircleIcon />
              <span>已完成</span>
              <em>{summary.completedLists}</em>
            </button>
          </div>

          <div className="directory-toolbar-right">
            <div className="view-switch" role="group" aria-label="切换视图">
              <button
                type="button"
                aria-pressed={viewMode === "grid"}
                aria-label="网格视图"
                title="网格视图"
                onClick={() => changeViewMode("grid")}
              >
                <GridIcon />
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "list"}
                aria-label="列表视图"
                title="列表视图"
                onClick={() => changeViewMode("list")}
              >
                <ListIcon />
              </button>
            </div>

            {missingDefaultsCount > 0 && (
              <button className="btn btn--secondary btn--sm" type="button" onClick={onRestoreDefaults}>
                <RotateCcwIcon />
                恢复默认
              </button>
            )}

            <button className="btn btn--secondary btn--sm" type="button" onClick={onOpenBackup}>
              <ArchiveIcon />
              备份与恢复
            </button>

            <button className="btn btn--secondary btn--sm" type="button" onClick={onOpenTrash}>
              <TrashIcon />
              回收站
              {trashedCount > 0 && <span className="badge-count">{trashedCount}</span>}
            </button>

            <button className="btn btn--primary btn--sm" type="button" onClick={onOpenCreate}>
              <PlusIcon />
              新建清单
            </button>
          </div>
        </div>

        {filtering && (
          <div className="directory-meta-bar">
            <p className="directory-results" aria-live="polite">
              {searching
                ? `找到 ${visibleChecklists.length} / ${checklists.length} 张清单 · 筛选时暂停排序`
                : `当前显示 ${visibleChecklists.length} / ${checklists.length} 张清单 · 筛选时暂停排序`}
            </p>
            <button
              className="text-btn"
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
              }}
            >
              重置筛选
            </button>
          </div>
        )}

        {visibleChecklists.length > 0 ? (
          <div className={`directory-grid ${viewMode === "list" ? "list-view" : ""}`}>
            {visibleChecklists.map((checklist, index) => {
              const checkedIds = checkedById[checklist.id] ?? new Set<string>();
              const progress = checklistProgress(checklist.items, checkedIds);
              const percent = progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0;
              const allDone = progress.total > 0 && progress.remaining === 0;
              const matches = searching
                ? matchingChecklistItems(checklist.items, searchQuery).slice(0, 3).map(({ label }) => label).join("、")
                : "";
              const tone = toneForChecklist(checklist, index);
              const targetHref = checklistHref(checklist);

              return (
                <article
                  key={checklist.id}
                  className={`checklist-card ${draggedId === checklist.id ? "checklist-card--dragging" : ""} ${allDone ? "checklist-card--done" : ""}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                  }}
                  onDrop={(e) => handleDrop(e, checklist.id)}
                >
                  <a
                    className="checklist-card__body"
                    href={targetHref}
                    onClick={(e) => handleLinkClick(e, targetHref)}
                  >
                    <div className="checklist-card__top">
                      <span className={`card-icon card-icon--${tone}`}>
                        {checklist.slug === "travel" ? (
                          <LuggageIcon />
                        ) : allDone ? (
                          <CheckSquareIcon />
                        ) : (
                          <SparkleListIcon />
                        )}
                      </span>
                      <span className={`progress-pill ${allDone ? "progress-pill--done" : ""}`}>
                        {progress.total === 0
                          ? "空清单"
                          : allDone
                            ? `已完成 ${progress.total} 项`
                            : `${progress.completed} / ${progress.total}`}
                      </span>
                    </div>

                    <div className="checklist-card__text">
                      <h3>{checklist.title}</h3>
                      <p>{checklist.description || "暂无说明"}</p>
                      {matches && (
                        <p className="checklist-card__matches">匹配项目：{matches}</p>
                      )}
                    </div>

                    <div className="checklist-card__progress" aria-label={`已完成 ${progress.completed} / ${progress.total} 项`}>
                      <div className="progress-track">
                        <div
                          className={`progress-fill ${allDone ? "progress-fill--done" : ""}`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="progress-caption">
                        {progress.total === 0
                          ? "0 项"
                          : allDone
                            ? "100%"
                            : `剩 ${progress.remaining} 项`}
                      </span>
                    </div>
                  </a>

                  <div className="checklist-card__footer">
                    <div className="checklist-card__sort">
                      <button
                        className="sort-btn sort-btn--handle"
                        type="button"
                        draggable={!filtering}
                        disabled={filtering}
                        aria-label={`拖动“${checklist.title}”调整顺序`}
                        title={filtering ? "清空筛选后可调整顺序" : "拖动调整顺序"}
                        onDragStart={(e) => handleDragStart(e, checklist.id)}
                        onDragEnd={() => setDraggedId("")}
                      >
                        <GripIcon />
                      </button>
                      <button
                        className="sort-btn"
                        type="button"
                        disabled={filtering || index === 0}
                        aria-label={`将“${checklist.title}”上移`}
                        title="上移"
                        onClick={() => moveChecklist(index, -1)}
                      >
                        <ArrowUpIcon />
                      </button>
                      <button
                        className="sort-btn"
                        type="button"
                        disabled={filtering || index === checklists.length - 1}
                        aria-label={`将“${checklist.title}”下移`}
                        title="下移"
                        onClick={() => moveChecklist(index, 1)}
                      >
                        <ArrowDownIcon />
                      </button>
                    </div>

                    <div className="checklist-card__links">
                      <a
                        className="text-btn"
                        href={`${targetHref}?edit=1`}
                        onClick={(e) => handleLinkClick(e, `${targetHref}?edit=1`)}
                      >
                        <EditIcon />
                        编辑
                      </a>
                      <button
                        className="text-btn text-btn--danger"
                        type="button"
                        onClick={() => onDelete(checklist)}
                      >
                        删除
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-state" role="status">
            <span className="empty-state__icon">
              {filtering ? <SearchIcon /> : <CheckSquareIcon />}
            </span>
            <h3>{filtering ? "没有找到匹配的清单" : "还没有清单"}</h3>
            <p>
              {filtering
                ? "换个关键词，或者切换回全部状态看看。"
                : "先建一张清单，把待办或出行准备拆解成清晰的小项。"}
            </p>
            {filtering ? (
              <button
                className="btn btn--secondary"
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                }}
              >
                查看全部清单
              </button>
            ) : (
              <button className="btn btn--primary" type="button" onClick={onOpenCreate}>
                <PlusIcon />
                新建清单
              </button>
            )}
          </div>
        )}

        <p className="sr-only" aria-live="polite">{sortMessage}</p>
      </section>
    </div>
  );
}
