import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import {
  keepLocalConflictVersion,
  openLogout,
  refreshAccountSnapshot,
  startLogin,
  useRemoteConflictVersion,
  type AccountState,
} from "../lib/account-sync";
import {
  applyChecklistBackup,
  BackupValidationError,
  downloadChecklistBackup,
  parseChecklistBackup,
  type ChecklistBackup,
  type ImportMode,
} from "../lib/checklist-backup";
import {
  MAX_ITEMS_PER_LIST,
  MAX_LISTS,
  MAX_TOTAL_ITEMS,
  newChecklistItem,
  reorderEntries,
  type Checklist,
} from "../lib/checklist-store";
import { parseQuickItems } from "../lib/checklist-view.mjs";
import { ArrowDownIcon, ArrowUpIcon, CloseIcon, GripIcon, PlusIcon, RefreshIcon, TrashIcon } from "./Icons";

function useEscapeClose(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);
}

type CreateDialogProps = {
  open: boolean;
  currentListCount: number;
  currentTotalItems: number;
  onClose: () => void;
  onCreate: (title: string, description: string, initialItems: string[]) => void;
};

export function CreateChecklistDialog({
  open,
  currentListCount,
  currentTotalItems,
  onClose,
  onCreate,
}: CreateDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [quickItems, setQuickItems] = useState("");
  const [error, setError] = useState("");
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEscapeClose(open, onClose);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => titleInputRef.current?.focus());
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("请输入清单名称。");
      return;
    }
    if (currentListCount >= MAX_LISTS) {
      setError(`最多可创建 ${MAX_LISTS} 张清单（含回收站），请先清理旧清单。`);
      return;
    }
    const items = parseQuickItems(quickItems);
    if (items.length > MAX_ITEMS_PER_LIST) {
      setError(`单张清单最多包含 ${MAX_ITEMS_PER_LIST} 个项目。`);
      return;
    }
    if (currentTotalItems + items.length > MAX_TOTAL_ITEMS) {
      setError(`所有清单合计最多包含 ${MAX_TOTAL_ITEMS} 个项目，当前剩余 ${Math.max(0, MAX_TOTAL_ITEMS - currentTotalItems)} 项额度。`);
      return;
    }
    onCreate(trimmed, description.trim(), items);
  };

  return (
    <div className="dialog-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="dialog" role="dialog" aria-modal="true" aria-labelledby="create-dialog-title" onSubmit={handleSubmit}>
        <div className="dialog__header">
          <div>
            <h2 id="create-dialog-title">新建清单</h2>
            <p className="dialog__subtitle">创建一个新的待办或核对清单，可顺手粘贴初始项目。</p>
          </div>
          <button className="icon-btn" type="button" aria-label="关闭" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <label className="field">
          <span>名称</span>
          <input
            ref={titleInputRef}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={60}
            placeholder="例如：露营清单、周末采购"
            required
          />
        </label>

        <label className="field">
          <span>说明（可选）</span>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={160}
            placeholder="简单说明这张清单的用途"
          />
        </label>

        <label className="field">
          <span>初始项目（可选，每行一项）</span>
          <textarea
            value={quickItems}
            onChange={(e) => setQuickItems(e.target.value)}
            rows={4}
            placeholder={"身份证\n充电宝\n防晒霜"}
          />
        </label>

        {error && <p className="dialog__error" role="alert">{error}</p>}
        <p className="dialog__hint">清单会立即保存到本机，登录账号后自动跨设备同步。</p>

        <div className="dialog__actions">
          <button className="btn btn--secondary" type="button" onClick={onClose}>取消</button>
          <button className="btn btn--primary" type="submit">创建清单</button>
        </div>
      </form>
    </div>
  );
}

type EditDialogProps = {
  checklist: Checklist | null;
  onClose: () => void;
  onSave: (updated: Checklist) => void;
  onDelete: () => void;
};

export function EditChecklistDialog({ checklist, onClose, onSave, onDelete }: EditDialogProps) {
  const [title, setTitle] = useState(() => checklist?.title ?? "");
  const [description, setDescription] = useState(() => checklist?.description ?? "");
  const [items, setItems] = useState<Checklist["items"]>(() => checklist?.items.map((item) => ({ ...item })) ?? []);
  const [draggedId, setDraggedId] = useState("");
  const [sortMessage, setSortMessage] = useState("");

  useEscapeClose(Boolean(checklist), onClose);

  if (!checklist) return null;

  const moveDraftItem = (index: number, offset: number) => {
    const targetIndex = index + offset;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const moved = items[index];
    setItems((prev) => reorderEntries(prev, index, targetIndex));
    setSortMessage(`“${moved.label || `第 ${index + 1} 项`}”已移到第 ${targetIndex + 1} 位，保存后生效。`);
  };

  const handleDragStart = (event: DragEvent, itemId: string) => {
    setDraggedId(itemId);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", itemId);
  };

  const handleDrop = (event: DragEvent, targetId: string) => {
    event.preventDefault();
    const sourceId = draggedId || event.dataTransfer.getData("text/plain");
    setDraggedId("");
    if (!sourceId || sourceId === targetId) return;
    const sourceIndex = items.findIndex(({ id }) => id === sourceId);
    const targetIndex = items.findIndex(({ id }) => id === targetId);
    if (sourceIndex === -1 || targetIndex === -1) return;
    const moved = items[sourceIndex];
    setItems((prev) => reorderEntries(prev, sourceIndex, targetIndex));
    setSortMessage(`“${moved.label || `第 ${sourceIndex + 1} 项`}”已移到第 ${targetIndex + 1} 位，保存后生效。`);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    onSave({
      ...checklist,
      title: trimmedTitle,
      description: description.trim(),
      items: items
        .map((item) => ({ ...item, label: item.label.trim() }))
        .filter(({ label }) => Boolean(label)),
    });
  };

  return (
    <div className="dialog-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="dialog dialog--wide" role="dialog" aria-modal="true" aria-labelledby="edit-dialog-title" onSubmit={handleSubmit}>
        <div className="dialog__header">
          <div>
            <h2 id="edit-dialog-title">编辑清单</h2>
            <p className="dialog__subtitle">批量修改名称、说明或整理项目顺序。</p>
          </div>
          <button className="icon-btn" type="button" aria-label="关闭" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <label className="field">
          <span>名称</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} required />
        </label>

        <label className="field">
          <span>说明</span>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={160} rows={2} />
        </label>

        <div className="editor-items">
          <div className="editor-items__header">
            <strong>项目（{items.length}）</strong>
            <button
              className="btn btn--secondary btn--sm"
              type="button"
              onClick={() => setItems((prev) => [...prev, newChecklistItem()])}
            >
              <PlusIcon />
              添加一项
            </button>
          </div>

          <div className="editor-items__list">
            {items.map((item, index) => (
              <div
                key={item.id}
                className={`editor-item ${draggedId === item.id ? "editor-item--dragging" : ""}`}
                onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; }}
                onDrop={(e) => handleDrop(e, item.id)}
              >
                <button
                  className="sort-btn sort-btn--handle"
                  type="button"
                  draggable
                  aria-label={`拖动第 ${index + 1} 项调整顺序`}
                  title="拖动调整顺序"
                  onDragStart={(e) => handleDragStart(e, item.id)}
                  onDragEnd={() => setDraggedId("")}
                >
                  <GripIcon />
                </button>
                <input
                  value={item.label}
                  onChange={(e) => {
                    const value = e.target.value;
                    setItems((prev) => prev.map((entry) => entry.id === item.id ? { ...entry, label: value } : entry));
                  }}
                  aria-label={`第 ${index + 1} 项`}
                  maxLength={100}
                  placeholder="输入项目内容"
                />
                <div className="editor-item__actions">
                  <button
                    className="sort-btn"
                    type="button"
                    disabled={index === 0}
                    aria-label={`将第 ${index + 1} 项上移`}
                    onClick={() => moveDraftItem(index, -1)}
                  >
                    <ArrowUpIcon />
                  </button>
                  <button
                    className="sort-btn"
                    type="button"
                    disabled={index === items.length - 1}
                    aria-label={`将第 ${index + 1} 项下移`}
                    onClick={() => moveDraftItem(index, 1)}
                  >
                    <ArrowDownIcon />
                  </button>
                  <button
                    className="icon-btn icon-btn--danger"
                    type="button"
                    aria-label={`删除第 ${index + 1} 项`}
                    onClick={() => setItems((prev) => prev.filter((_, i) => i !== index))}
                  >
                    <CloseIcon />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className="sr-only" aria-live="polite">{sortMessage}</p>
        </div>

        <div className="dialog__actions dialog__actions--split">
          <button className="btn btn--danger" type="button" onClick={onDelete}>
            <TrashIcon />
            删除清单
          </button>
          <div className="dialog__actions-right">
            <button className="btn btn--secondary" type="button" onClick={onClose}>取消</button>
            <button className="btn btn--primary" type="submit">保存</button>
          </div>
        </div>
      </form>
    </div>
  );
}

type BackupDialogProps = {
  open: boolean;
  onClose: () => void;
  onImported: () => void;
};

export function BackupDialog({ open, onClose, onImported }: BackupDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedBackup, setSelectedBackup] = useState<ChecklistBackup | null>(null);
  const [selectedName, setSelectedName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEscapeClose(open, onClose);

  if (!open) return null;

  const handleExport = () => {
    downloadChecklistBackup();
    setError("");
    setMessage("备份文件已下载。");
  };

  const handleSelectFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    setMessage("");
    setSelectedBackup(null);
    try {
      setSelectedBackup(parseChecklistBackup(await file.text(), file.size));
      setSelectedName(file.name);
    } catch (err) {
      setError(err instanceof BackupValidationError ? err.message : "无法读取这个备份文件。");
    }
  };

  const handleImport = (mode: ImportMode) => {
    if (!selectedBackup) return;
    if (mode === "replace" && !window.confirm("覆盖导入会替换当前全部清单和勾选状态，确定继续吗？")) return;
    setError("");
    try {
      const result = applyChecklistBackup(selectedBackup, mode);
      onImported();
      const notes = [
        `已导入 ${result.imported} 张清单`,
        result.skipped ? `跳过 ${result.skipped} 张已有清单` : "",
        result.expired ? `忽略 ${result.expired} 张已过期的回收站清单` : "",
      ].filter(Boolean);
      setMessage(`${notes.join("，")}。`);
      setSelectedBackup(null);
      setSelectedName("");
    } catch (err) {
      setError(err instanceof BackupValidationError ? err.message : "导入失败，现有数据未更改。");
    }
  };

  const formatBackupTime = (backup: ChecklistBackup) =>
    new Intl.DateTimeFormat("zh-CN", { dateStyle: "medium", timeStyle: "short" }).format(Date.parse(backup.exportedAt));

  return (
    <div className="dialog-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="backup-dialog-title">
        <div className="dialog__header">
          <div>
            <h2 id="backup-dialog-title">备份与恢复</h2>
            <p className="dialog__subtitle">备份包含全部清单、勾选状态和回收站内容（v1 格式）。</p>
          </div>
          <button className="icon-btn" type="button" aria-label="关闭" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <div className="backup-row">
          <div>
            <strong>导出数据</strong>
            <p>下载 JSON 备份文件，建议定期保存到安全位置。</p>
          </div>
          <button className="btn btn--primary btn--sm" type="button" onClick={handleExport}>下载备份</button>
        </div>

        <div className="backup-row">
          <div>
            <strong>导入数据</strong>
            <p>选择由 SGAO Todo 导出的 JSON 备份文件。</p>
          </div>
          <button className="btn btn--secondary btn--sm" type="button" onClick={() => inputRef.current?.click()}>
            选择文件
          </button>
          <input
            ref={inputRef}
            className="sr-only"
            type="file"
            accept=".json,application/json"
            onChange={(e) => void handleSelectFile(e)}
          />
        </div>

        {selectedBackup && (
          <div className="backup-preview">
            <strong>{selectedName}</strong>
            <span>{selectedBackup.lists.length} 张清单 · 导出于 {formatBackupTime(selectedBackup)}</span>
            <p>“合并”会保留当前清单并跳过相同 ID；“覆盖”会完整替换当前数据。</p>
            <div className="dialog__actions">
              <button className="btn btn--secondary btn--sm" type="button" onClick={() => handleImport("merge")}>
                合并导入
              </button>
              <button className="btn btn--danger btn--sm" type="button" onClick={() => handleImport("replace")}>
                覆盖导入
              </button>
            </div>
          </div>
        )}

        {message && <p className="dialog__success" aria-live="polite">{message}</p>}
        {error && <p className="dialog__error" role="alert">{error}</p>}
      </section>
    </div>
  );
}

type TrashDialogProps = {
  open: boolean;
  trashed: Checklist[];
  onClose: () => void;
  onRestore: (checklist: Checklist) => void;
  onPermanentDelete: (checklist: Checklist) => void;
};

export function TrashDialog({ open, trashed, onClose, onRestore, onPermanentDelete }: TrashDialogProps) {
  useEscapeClose(open, onClose);
  if (!open) return null;

  const formatDeletedTime = (checklist: Checklist) => {
    if (!checklist.deletedAt) return "";
    return new Intl.DateTimeFormat("zh-CN", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(Date.parse(checklist.deletedAt));
  };

  return (
    <div className="dialog-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="trash-dialog-title">
        <div className="dialog__header">
          <div>
            <h2 id="trash-dialog-title">回收站</h2>
            <p className="dialog__subtitle">删除的清单会保留 30 天，期间可随时恢复。</p>
          </div>
          <button className="icon-btn" type="button" aria-label="关闭" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        {trashed.length ? (
          <div className="trash-list">
            {trashed.map((checklist) => (
              <article key={checklist.id} className="trash-item">
                <div className="trash-item__meta">
                  <strong>{checklist.title}</strong>
                  <span>{checklist.items.length} 项 · 删除于 {formatDeletedTime(checklist)}</span>
                </div>
                <div className="trash-item__actions">
                  <button className="text-btn" type="button" onClick={() => onRestore(checklist)}>
                    恢复
                  </button>
                  <button className="text-btn text-btn--danger" type="button" onClick={() => onPermanentDelete(checklist)}>
                    永久删除
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="dialog__empty">回收站是空的。</p>
        )}
      </section>
    </div>
  );
}

type AccountDialogProps = {
  open: boolean;
  account: AccountState;
  onClose: () => void;
};

export function AccountDialog({ open, account, onClose }: AccountDialogProps) {
  useEscapeClose(open, onClose);
  if (!open) return null;

  const formatSyncTime = () => {
    if (!account.lastSyncedAt) return "";
    const timestamp = Date.parse(account.lastSyncedAt);
    if (Number.isNaN(timestamp)) return "";
    return new Intl.DateTimeFormat("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(timestamp);
  };

  const syncTime = formatSyncTime();

  return (
    <div className="dialog-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="account-dialog-title">
        <div className="dialog__header">
          <div>
            <h2 id="account-dialog-title">跨设备同步</h2>
            <p className="dialog__subtitle">使用 SGAO 统一账号同步全部清单、勾选状态与回收站。</p>
          </div>
          <button className="icon-btn" type="button" aria-label="关闭" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <div className="account-card">
          <div className="account-card__row">
            <span className="account-card__label">当前账号</span>
            <strong>{account.signedIn ? account.email : "未登录（仅本机保存）"}</strong>
          </div>
          <div className="account-card__row">
            <span className="account-card__label">同步状态</span>
            <span>
              {account.message}
              {syncTime ? ` · 上次同步 ${syncTime}` : ""}
            </span>
          </div>
          <div className="account-card__row">
            <span className="account-card__label">网络状态</span>
            <span>{account.online ? "在线" : "离线（修改会暂存本机，联网后同步）"}</span>
          </div>
        </div>

        {account.conflict ? (
          <div className="conflict-box">
            <p>检测到多设备同步冲突，请选择要保留的版本：</p>
            <div className="dialog__actions">
              <button className="btn btn--secondary" type="button" onClick={useRemoteConflictVersion}>
                使用云端
              </button>
              <button className="btn btn--primary" type="button" onClick={keepLocalConflictVersion}>
                保留本机
              </button>
            </div>
          </div>
        ) : (
          <div className="dialog__actions">
            {account.signedIn && (
              <button
                className="btn btn--secondary"
                type="button"
                disabled={!account.online || account.syncing}
                onClick={() => void refreshAccountSnapshot()}
              >
                <RefreshIcon />
                立即刷新
              </button>
            )}
            {!account.ready ? (
              <button className="btn btn--primary" type="button" disabled>检查中…</button>
            ) : account.signedIn ? (
              <button className="btn btn--danger" type="button" onClick={openLogout}>退出登录</button>
            ) : (
              <button className="btn btn--primary" type="button" onClick={startLogin}>登录账号</button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
