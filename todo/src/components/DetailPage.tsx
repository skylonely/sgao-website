import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type FormEvent,
  type MouseEvent,
} from "react";
import {
  getVisitorId,
  scheduleAccountSync,
  type AccountState,
} from "../lib/account-sync";
import { flushAnonymousChecks, queueAnonymousCheck } from "../lib/anonymous-sync";
import {
  isDefaultChecklist,
  MAX_ITEMS_PER_LIST,
  MAX_TOTAL_ITEMS,
  newChecklistItem,
  reorderEntries,
  totalItemCount,
  writeLocalCheckedIds,
  type Checklist,
  type ChecklistItem,
} from "../lib/checklist-store";
import { checklistProgress, filterChecklistItems } from "../lib/checklist-view.mjs";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowUpIcon,
  CheckIcon,
  CloseIcon,
  EditIcon,
  GripIcon,
  PlusIcon,
  RotateCcwIcon,
  TrashIcon,
} from "./Icons";

type ItemFilter = "all" | "unchecked" | "checked";

type DetailPageProps = {
  checklist: Checklist | null;
  checkedIds: Set<string>;
  account: AccountState;
  autoFocusQuickAdd: boolean;
  onNavigateHome: () => void;
  onSaveChecklist: (updated: Checklist) => void;
  onOpenBulkEdit: () => void;
  onDeleteChecklist: (checklist: Checklist) => void;
  onCheckedChanged: () => void;
};

export function DetailPage({
  checklist,
  checkedIds,
  account,
  autoFocusQuickAdd,
  onNavigateHome,
  onSaveChecklist,
  onOpenBulkEdit,
  onDeleteChecklist,
  onCheckedChanged,
}: DetailPageProps) {
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());
  const [statusOverride, setStatusOverride] = useState<string | null>(null);
  const [itemFilter, setItemFilter] = useState<ItemFilter>("all");
  const [newItemLabel, setNewItemLabel] = useState("");
  const [addError, setAddError] = useState("");
  const [editingMeta, setEditingMeta] = useState(false);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingItemLabel, setEditingItemLabel] = useState("");
  const [draggedItemId, setDraggedItemId] = useState("");
  const [itemSortMessage, setItemSortMessage] = useState("");
  const quickAddRef = useRef<HTMLInputElement>(null);

  const isDefault = checklist ? isDefaultChecklist(checklist) : false;

  const defaultStatus = account.signedIn
    ? "勾选和编辑会自动同步到账号"
    : !isDefault
      ? "勾选和编辑会自动保存在此浏览器"
      : account.online
        ? "勾选会自动保存到此浏览器的个人清单"
        : "当前离线，勾选已保存在本机并在联网后同步";
  const status = statusOverride ?? defaultStatus;

  const progress = useMemo(
    () => checklistProgress(checklist?.items ?? [], checkedIds),
    [checklist?.items, checkedIds],
  );
  const percent = progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0;
  const visibleItems = useMemo(
    () => filterChecklistItems(checklist?.items ?? [], checkedIds, itemFilter),
    [checklist?.items, checkedIds, itemFilter],
  );

  const syncAnonymousDefaultChecks = useCallback(async () => {
    if (!checklist || account.signedIn || !isDefault || !navigator.onLine) return;
    try {
      const flushed = await flushAnonymousChecks(getVisitorId());
      if (!flushed) throw new Error("Pending anonymous checks are still queued");
      const response = await fetch(`/api/v1/checklists/${checklist.id}`, {
        headers: { "X-Checklist-Visitor": getVisitorId() },
      });
      if (!response.ok) throw new Error("Checklist API rejected the request");
      const body = (await response.json()) as { data?: { checkedItemIds?: unknown } };
      const ids = Array.isArray(body.data?.checkedItemIds)
        ? body.data.checkedItemIds.filter((id): id is string => typeof id === "string")
        : [];
      writeLocalCheckedIds(checklist.id, new Set(ids));
      onCheckedChanged();
      setStatusOverride("勾选会自动保存到此浏览器的个人清单");
    } catch {
      setStatusOverride("暂时无法读取云端状态，当前显示本机勾选记录");
    }
  }, [checklist, account.signedIn, isDefault, onCheckedChanged]);

  useEffect(() => {
    if (!checklist) return;
    document.title = `${checklist.title} · SGAO Todo`;
    const timer = window.setTimeout(() => {
      void syncAnonymousDefaultChecks();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [checklist, syncAnonymousDefaultChecks]);

  useEffect(() => {
    if (!checklist) return;
    const onOnline = () => void syncAnonymousDefaultChecks();
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [checklist, syncAnonymousDefaultChecks]);

  useEffect(() => {
    if (autoFocusQuickAdd && checklist) {
      requestAnimationFrame(() => quickAddRef.current?.focus());
    }
  }, [autoFocusQuickAdd, checklist]);

  if (!checklist) {
    return (
      <section className="detail-wrap">
        <div className="empty-state">
          <h3>没有找到这张清单</h3>
          <p>它可能已被删除，或仅保存在另一台设备上。</p>
          <button className="btn btn--primary" type="button" onClick={onNavigateHome}>
            <ArrowLeftIcon />
            返回清单首页
          </button>
        </div>
      </section>
    );
  }

  const toggleItem = async (itemId: string, checked: boolean) => {
    const next = new Set(checkedIds);
    if (checked) next.add(itemId);
    else next.delete(itemId);
    writeLocalCheckedIds(checklist.id, next);
    onCheckedChanged();

    if (account.signedIn) {
      scheduleAccountSync();
      setStatusOverride("正在同步到账号…");
      return;
    }

    if (!isDefault) {
      setStatusOverride("已保存到此浏览器");
      return;
    }

    queueAnonymousCheck(checklist.id, itemId, checked);
    if (!navigator.onLine) {
      setStatusOverride("离线修改已保存，联网后自动同步");
      return;
    }

    setSavingIds((prev) => new Set(prev).add(itemId));
    setStatusOverride("正在保存…");
    const flushed = await flushAnonymousChecks(getVisitorId());
    setStatusOverride(flushed ? "已保存" : "暂时无法同步，联网后会自动重试");
    setSavingIds((prev) => {
      const copy = new Set(prev);
      copy.delete(itemId);
      return copy;
    });
  };

  const resetAllChecks = async () => {
    if (progress.completed === 0) return;
    if (!window.confirm(`确定取消勾选全部 ${progress.completed} 个已完成项目吗？`)) return;
    const previouslyChecked = [...checkedIds];
    writeLocalCheckedIds(checklist.id, new Set());
    onCheckedChanged();

    if (account.signedIn) {
      scheduleAccountSync();
      setStatusOverride("已重置勾选并同步到账号");
      return;
    }
    if (isDefault) {
      previouslyChecked.forEach((itemId) => queueAnonymousCheck(checklist.id, itemId, false));
      if (navigator.onLine) {
        const flushed = await flushAnonymousChecks(getVisitorId());
        setStatusOverride(flushed ? "已重置全部勾选" : "暂时无法同步，联网后会自动重试");
      } else {
        setStatusOverride("离线修改已保存，联网后自动同步");
      }
      return;
    }
    setStatusOverride("已重置全部勾选");
  };

  const handleQuickAdd = (event: FormEvent) => {
    event.preventDefault();
    const label = newItemLabel.trim();
    if (!label) return;
    setAddError("");
    if (checklist.items.length >= MAX_ITEMS_PER_LIST) {
      setAddError(`单张清单最多包含 ${MAX_ITEMS_PER_LIST} 个项目。`);
      return;
    }
    if (totalItemCount() >= MAX_TOTAL_ITEMS) {
      setAddError(`所有清单合计最多包含 ${MAX_TOTAL_ITEMS} 个项目。`);
      return;
    }
    const updated: Checklist = {
      ...checklist,
      items: [...checklist.items, newChecklistItem(label)],
    };
    onSaveChecklist(updated);
    setNewItemLabel("");
    if (itemFilter === "checked") setItemFilter("all");
    setStatusOverride(account.signedIn ? "已添加并同步到账号" : "已保存到此浏览器");
    quickAddRef.current?.focus();
  };

  const beginMetaEdit = () => {
    setMetaTitle(checklist.title);
    setMetaDescription(checklist.description);
    setEditingMeta(true);
  };

  const saveMetaEdit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = metaTitle.trim();
    if (!trimmed) return;
    onSaveChecklist({
      ...checklist,
      title: trimmed,
      description: metaDescription.trim(),
    });
    setEditingMeta(false);
    setStatusOverride(account.signedIn ? "已更新清单信息并同步" : "清单信息已保存");
  };

  const beginItemEdit = (item: ChecklistItem) => {
    setEditingItemId(item.id);
    setEditingItemLabel(item.label);
  };

  const commitItemEdit = () => {
    if (!editingItemId) return;
    const trimmed = editingItemLabel.trim();
    if (!trimmed) {
      setEditingItemId(null);
      return;
    }
    onSaveChecklist({
      ...checklist,
      items: checklist.items.map((item) =>
        item.id === editingItemId ? { ...item, label: trimmed } : item,
      ),
    });
    setEditingItemId(null);
    setStatusOverride(account.signedIn ? "已更新并同步到账号" : "已保存到此浏览器");
  };

  const removeItem = (itemId: string) => {
    const nextItems = checklist.items.filter(({ id }) => id !== itemId);
    onSaveChecklist({ ...checklist, items: nextItems });
    if (checkedIds.has(itemId)) {
      const nextChecked = new Set(checkedIds);
      nextChecked.delete(itemId);
      writeLocalCheckedIds(checklist.id, nextChecked);
      onCheckedChanged();
    }
    setStatusOverride(account.signedIn ? "已删除项目并同步" : "已保存到此浏览器");
  };

  const moveItem = (index: number, offset: number) => {
    if (itemFilter !== "all") return;
    const targetIndex = index + offset;
    if (targetIndex < 0 || targetIndex >= checklist.items.length) return;
    const moved = checklist.items[index];
    onSaveChecklist({
      ...checklist,
      items: reorderEntries(checklist.items, index, targetIndex),
    });
    setItemSortMessage(`“${moved.label}”已移到第 ${targetIndex + 1} 位。`);
  };

  const handleItemDragStart = (event: DragEvent, itemId: string) => {
    if (itemFilter !== "all") {
      event.preventDefault();
      return;
    }
    setDraggedItemId(itemId);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", itemId);
  };

  const handleItemDrop = (event: DragEvent, targetId: string) => {
    event.preventDefault();
    if (itemFilter !== "all") return;
    const sourceId = draggedItemId || event.dataTransfer.getData("text/plain");
    setDraggedItemId("");
    if (!sourceId || sourceId === targetId) return;
    const sourceIndex = checklist.items.findIndex(({ id }) => id === sourceId);
    const targetIndex = checklist.items.findIndex(({ id }) => id === targetId);
    if (sourceIndex === -1 || targetIndex === -1) return;
    const moved = checklist.items[sourceIndex];
    onSaveChecklist({
      ...checklist,
      items: reorderEntries(checklist.items, sourceIndex, targetIndex),
    });
    setItemSortMessage(`“${moved.label}”已移到第 ${targetIndex + 1} 位。`);
  };

  const handleBackClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onNavigateHome();
  };

  const allDone = progress.total > 0 && progress.remaining === 0;

  return (
    <section className="detail-wrap">
      <div className="detail-nav">
        <a className="back-link" href="/" onClick={handleBackClick}>
          <ArrowLeftIcon />
          返回全部清单
        </a>
        <div className="detail-nav__actions">
          <button className="btn btn--secondary btn--sm" type="button" onClick={onOpenBulkEdit}>
            <EditIcon />
            编辑清单
          </button>
          <button
            className="btn btn--danger btn--sm"
            type="button"
            onClick={() => onDeleteChecklist(checklist)}
          >
            <TrashIcon />
            删除
          </button>
        </div>
      </div>

      <header className="detail-header-card">
        {editingMeta ? (
          <form className="meta-inline-form" onSubmit={saveMetaEdit}>
            <input
              className="meta-inline-form__title"
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              maxLength={60}
              placeholder="清单名称"
              required
              autoFocus
            />
            <input
              className="meta-inline-form__desc"
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              maxLength={160}
              placeholder="添加一句清单说明（可选）"
            />
            <div className="meta-inline-form__actions">
              <button className="btn btn--primary btn--sm" type="submit">保存</button>
              <button className="btn btn--secondary btn--sm" type="button" onClick={() => setEditingMeta(false)}>
                取消
              </button>
            </div>
          </form>
        ) : (
          <div className="detail-header-card__top">
            <div className="detail-header-card__title-group">
              <h1>{checklist.title}</h1>
              <p className="detail-header-card__desc">
                {checklist.description || "点击右侧铅笔可补充清单说明"}
              </p>
            </div>
            <button
              className="icon-btn"
              type="button"
              aria-label="编辑标题和说明"
              title="编辑标题和说明"
              onClick={beginMetaEdit}
            >
              <EditIcon />
            </button>
          </div>
        )}

        <div className="detail-progress-bar">
          <div className="detail-progress-bar__meta">
            <span className={`detail-progress-bar__count ${allDone ? "is-done" : ""}`} aria-live="polite">
              {progress.total === 0
                ? "还没有待办项目"
                : allDone
                  ? `全部 ${progress.total} 项已完成`
                  : `已完成 ${progress.completed} / ${progress.total} 项（${percent}%）`}
            </span>
            <span className="detail-sync-note" aria-live="polite">{status}</span>
          </div>
          <div className="progress-track progress-track--lg">
            <div
              className={`progress-fill ${allDone ? "progress-fill--done" : ""}`}
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </header>

      <form className="quick-add" onSubmit={handleQuickAdd}>
        <PlusIcon className="icon quick-add__icon" />
        <label className="sr-only" htmlFor="quick-add-input">快速添加项目</label>
        <input
          ref={quickAddRef}
          id="quick-add-input"
          value={newItemLabel}
          onChange={(e) => {
            setNewItemLabel(e.target.value);
            if (addError) setAddError("");
          }}
          maxLength={100}
          placeholder="添加一项待办，按回车快速保存…"
          autoComplete="off"
        />
        <button className="btn btn--primary btn--sm" type="submit" disabled={!newItemLabel.trim()}>
          添加
        </button>
      </form>
      {addError && <p className="inline-error" role="alert">{addError}</p>}

      <div className="detail-toolbar">
        <div className="checklist-filters" role="group" aria-label="筛选项目">
          <button
            type="button"
            aria-pressed={itemFilter === "all"}
            onClick={() => setItemFilter("all")}
          >
            全部 <em>{progress.total}</em>
          </button>
          <button
            type="button"
            aria-pressed={itemFilter === "unchecked"}
            onClick={() => setItemFilter("unchecked")}
          >
            未完成 <em>{progress.remaining}</em>
          </button>
          <button
            type="button"
            aria-pressed={itemFilter === "checked"}
            onClick={() => setItemFilter("checked")}
          >
            已完成 <em>{progress.completed}</em>
          </button>
        </div>

        {progress.completed > 0 && (
          <button className="text-btn" type="button" onClick={() => void resetAllChecks()}>
            <RotateCcwIcon />
            重置已完成
          </button>
        )}
      </div>

      {visibleItems.length > 0 ? (
        <div className="task-list">
          {visibleItems.map((item, index) => {
            const isChecked = checkedIds.has(item.id);
            const isSaving = savingIds.has(item.id);
            const isEditing = editingItemId === item.id;
            const canReorder = itemFilter === "all" && !isEditing;

            return (
              <div
                key={item.id}
                className={`task-row ${isChecked ? "task-row--checked" : ""} ${draggedItemId === item.id ? "task-row--dragging" : ""}`}
                data-checklist-id={item.id}
                onDragOver={(e) => {
                  if (!canReorder) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                }}
                onDrop={(e) => handleItemDrop(e, item.id)}
              >
                <button
                  className="sort-btn sort-btn--handle task-row__drag"
                  type="button"
                  draggable={canReorder}
                  disabled={!canReorder}
                  aria-label={`拖动“${item.label}”调整顺序`}
                  title={canReorder ? "拖动调整顺序" : "切换到全部视图可调整顺序"}
                  onDragStart={(e) => handleItemDragStart(e, item.id)}
                  onDragEnd={() => setDraggedItemId("")}
                >
                  <GripIcon />
                </button>

                <label className="task-checkbox">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    disabled={isSaving}
                    onChange={(e) => void toggleItem(item.id, e.target.checked)}
                  />
                  <span className="task-checkbox__box" aria-hidden="true">
                    {isChecked && <CheckIcon />}
                  </span>
                </label>

                {isEditing ? (
                  <form
                    className="task-inline-edit"
                    onSubmit={(e) => {
                      e.preventDefault();
                      commitItemEdit();
                    }}
                  >
                    <input
                      value={editingItemLabel}
                      onChange={(e) => setEditingItemLabel(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") setEditingItemId(null);
                      }}
                      onBlur={commitItemEdit}
                      maxLength={100}
                      aria-label="编辑项目内容"
                      autoFocus
                    />
                  </form>
                ) : (
                  <span
                    className="task-row__label"
                    onClick={() => void toggleItem(item.id, !isChecked)}
                    onDoubleClick={() => beginItemEdit(item)}
                  >
                    {item.label}
                  </span>
                )}

                <div className="task-row__actions">
                  {!isEditing && (
                    <button
                      className="icon-btn"
                      type="button"
                      aria-label={`编辑“${item.label}”`}
                      title="编辑"
                      onClick={() => beginItemEdit(item)}
                    >
                      <EditIcon />
                    </button>
                  )}
                  <button
                    className="sort-btn"
                    type="button"
                    disabled={!canReorder || index === 0}
                    aria-label={`将“${item.label}”上移`}
                    title="上移"
                    onClick={() => moveItem(index, -1)}
                  >
                    <ArrowUpIcon />
                  </button>
                  <button
                    className="sort-btn"
                    type="button"
                    disabled={!canReorder || index === checklist.items.length - 1}
                    aria-label={`将“${item.label}”下移`}
                    title="下移"
                    onClick={() => moveItem(index, 1)}
                  >
                    <ArrowDownIcon />
                  </button>
                  <button
                    className="icon-btn icon-btn--danger"
                    type="button"
                    aria-label={`删除“${item.label}”`}
                    title="删除"
                    onClick={() => removeItem(item.id)}
                  >
                    <CloseIcon />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : checklist.items.length > 0 ? (
        <div className="empty-state empty-state--compact" role="status">
          <p>{itemFilter === "unchecked" ? "没有未完成项目，全部完成了！" : "还没有已完成项目。"}</p>
          <button className="btn btn--secondary btn--sm" type="button" onClick={() => setItemFilter("all")}>
            查看全部项目
          </button>
        </div>
      ) : (
        <div className="empty-state empty-state--compact">
          <p>这张清单还是空的，在上方输入框直接回车添加第一项吧。</p>
        </div>
      )}

      <p className="sr-only" aria-live="polite">{itemSortMessage}</p>
    </section>
  );
}
