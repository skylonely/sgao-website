"use client";

import { Icon } from "./NavIcon";
import { handleCardPointerEnter, handleCardPointerLeave, handleCardPointerMove } from "./card-motion";
import { startNavigationLogin, type NavigationAccountState } from "./navigation-sync";
import { type TodoOverview, type TodoOverviewStatus } from "./workbench-data";

const shortcuts = [
  { name: "随手记", description: "记录灵感，搜索与整理笔记", href: "https://notes.sgao.cc/", mark: "edit" },
  {
    name: "Todo 清单",
    description: "查看和整理你的待办",
    href: "https://todo.sgao.cc/",
    action: { label: "新建", icon: "plus", ariaLabel: "新建 Todo 清单", href: "https://todo.sgao.cc/?create=1" },
    mark: "check",
  },
  { name: "旅行计划", description: "行程、攻略与出发准备", href: "https://travel.sgao.cc/", mark: "plane" },
  { name: "知识库", description: "查阅收藏的技术笔记", href: "https://docs.sgao.cc/", mark: "book" },
  {
    name: "图片管理",
    description: "上传、整理与恢复图片",
    href: "https://img.sgao.cc/admin/files/",
    action: { label: "上传", icon: "upload", ariaLabel: "上传图片", href: "https://img.sgao.cc/admin/" },
    mark: "image",
  },
] as const;

export default function Workbench({ accountState, todoOverview, todoStatus, onRefreshTodo, onExportNavigation, onManageNavigationBackup }: {
  accountState: NavigationAccountState;
  todoOverview: TodoOverview | null;
  todoStatus: TodoOverviewStatus;
  onRefreshTodo: () => void;
  onExportNavigation: () => void;
  onManageNavigationBackup: () => void;
}) {
  const signedInEmail = accountState.signedIn ? accountState.email.trim().toLowerCase() : "";
  const currentOverview = todoStatus === "ready" && todoOverview?.email === signedInEmail ? todoOverview : null;
  const previewLists = currentOverview?.lists.slice(0, 3) ?? [];

  return (
    <section className="workbench" id="workbench" aria-labelledby="workbench-heading">
      <h2 id="workbench-heading"><Icon name="workbench" size={22} />我的工作台</h2>
      <div className="workbench-grid">
        {shortcuts.map((shortcut) => (
          <article
            className="workbench-shortcut"
            key={shortcut.href}
            onPointerEnter={handleCardPointerEnter}
            onPointerMove={(event) => handleCardPointerMove(event, 5.5)}
            onPointerLeave={handleCardPointerLeave}
          >
            <a className="workbench-shortcut-main" href={shortcut.href}>
              <span className="workbench-shortcut-mark"><Icon name={shortcut.mark} /></span>
              <strong>{shortcut.name}</strong>
              <small>{shortcut.description}</small>
            </a>
            {"action" in shortcut ? (
              <a className="workbench-shortcut-action" href={shortcut.action.href} aria-label={shortcut.action.ariaLabel}>
                <Icon name={shortcut.action.icon} size={15} />{shortcut.action.label}
              </a>
            ) : null}
          </article>
        ))}
      </div>

      {signedInEmail && (
        <div className="workbench-todo" aria-live="polite">
          <div className="workbench-todo-head">
            <h3><Icon name="check" />清单概览</h3>
            <div className="workbench-todo-actions">
              <button type="button" onClick={onRefreshTodo} disabled={todoStatus === "loading"}><Icon name="refresh" size={15} />刷新</button>
              <a href="https://todo.sgao.cc/">打开 Todo</a>
            </div>
          </div>
          {currentOverview ? (
            <>
              <p className="workbench-todo-summary">{currentOverview.listCount} 张清单 · {currentOverview.remaining} 项待完成</p>
              {previewLists.length > 0 ? (
                <ul className="workbench-todo-lists">
                  {previewLists.map((list) => (
                    <li key={list.id}>
                      <a href={list.href}>
                        <span>{list.title}</span>
                        <small>待完成 {list.remaining}/{list.total}</small>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : <p className="workbench-todo-message">还没有清单，可以去 Todo 创建。</p>}
              {currentOverview.listCount > previewLists.length && <small className="workbench-todo-note">按 Todo 中的顺序展示前 3 张清单。</small>}
            </>
          ) : (
            <p className="workbench-todo-message">
              {todoStatus === "error" ? "暂时无法读取清单。可以重试，或打开 Todo 检查登录状态。" : "正在读取清单…"}
            </p>
          )}
        </div>
      )}
      {accountState.ready && !signedInEmail && (
        <button className="workbench-login" type="button" onClick={startNavigationLogin}>登录后查看我的清单概览</button>
      )}

      <div className="workbench-backup" aria-labelledby="workbench-backup-heading">
        <div className="workbench-backup-head">
          <h3 id="workbench-backup-heading"><Icon name="backup" />统一备份中心</h3>
          <p>各系统独立备份，文件只下载到本机。</p>
        </div>
        <div className="workbench-backup-grid">
          <article
            className="workbench-backup-card"
            onPointerEnter={handleCardPointerEnter}
            onPointerMove={(event) => handleCardPointerMove(event, 4.5)}
            onPointerLeave={handleCardPointerLeave}
          >
            <h4><Icon name="edit" size={18} />随手记</h4>
            <p>全部笔记、回收站与 Markdown 导出。</p>
            <div className="workbench-backup-actions"><a href="https://notes.sgao.cc/?backup=1">备份与恢复</a></div>
          </article>
          <article
            className="workbench-backup-card"
            onPointerEnter={handleCardPointerEnter}
            onPointerMove={(event) => handleCardPointerMove(event, 4.5)}
            onPointerLeave={handleCardPointerLeave}
          >
            <h4><Icon name="globe" size={18} />导航数据</h4>
            <p>收藏、自定义网站、分类与本机足迹。</p>
            <div className="workbench-backup-actions">
              <button type="button" onClick={onExportNavigation}>下载备份</button>
              <button type="button" onClick={onManageNavigationBackup}>导入 / 恢复</button>
            </div>
          </article>
          <article
            className="workbench-backup-card"
            onPointerEnter={handleCardPointerEnter}
            onPointerMove={(event) => handleCardPointerMove(event, 4.5)}
            onPointerLeave={handleCardPointerLeave}
          >
            <h4><Icon name="check" size={18} />Todo 清单</h4>
            <p>全部清单、勾选状态和回收站内容。</p>
            <div className="workbench-backup-actions">
              <a href="https://todo.sgao.cc/?backup=1">备份与恢复</a>
            </div>
          </article>
          <article
            className="workbench-backup-card"
            onPointerEnter={handleCardPointerEnter}
            onPointerMove={(event) => handleCardPointerMove(event, 4.5)}
            onPointerLeave={handleCardPointerLeave}
          >
            <h4><Icon name="image" size={18} />图片库</h4>
            <p>按需导出原图 ZIP，或从备份安全恢复。</p>
            <div className="workbench-backup-actions">
              <a href="https://img.sgao.cc/admin/files/">选择并导出</a>
              <a href="https://img.sgao.cc/admin/#backup">导入并恢复</a>
            </div>
          </article>
        </div>
        <p className="workbench-backup-note">恢复前请确认备份来源与内容，只在原系统中导入。</p>
      </div>
    </section>
  );
}
