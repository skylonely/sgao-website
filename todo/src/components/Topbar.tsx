import type { MouseEvent } from "react";
import type { AccountState } from "../lib/account-sync";
import { BrandMark, CloudIcon, CloudOffIcon, MoonIcon, SunIcon } from "./Icons";

type TopbarProps = {
  isHome: boolean;
  theme: "light" | "dark";
  account: AccountState;
  onNavigateHome: (event: MouseEvent<HTMLAnchorElement>) => void;
  onToggleTheme: () => void;
  onOpenAccount: () => void;
};

export function Topbar({
  isHome,
  theme,
  account,
  onNavigateHome,
  onToggleTheme,
  onOpenAccount,
}: TopbarProps) {
  const accountLabel = !account.ready
    ? "检查账号…"
    : account.conflict
      ? "同步冲突"
      : !account.online
        ? "离线模式"
        : account.signedIn
          ? account.email.split("@")[0] || account.email
          : "登录同步";

  const statusTone = account.conflict
    ? "conflict"
    : !account.online
      ? "offline"
      : account.syncing
        ? "syncing"
        : account.signedIn
          ? "online"
          : "guest";

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a
          className="brand"
          href="/"
          onClick={onNavigateHome}
          aria-label="SGAO Todo 首页"
        >
          <BrandMark />
          <span>
            SGAO<b>Todo</b>
          </span>
        </a>

        <nav className="site-nav" aria-label="主导航">
          <a
            href="/"
            aria-current={isHome ? "page" : undefined}
            onClick={onNavigateHome}
          >
            全部清单
          </a>
          <a href="https://sgao.cc" rel="noopener">主站</a>
          <a href="https://tools.sgao.cc" rel="noopener">工具箱</a>
          <a href="https://notes.sgao.cc" rel="noopener">随手记</a>
          <a href="https://docs.sgao.cc" rel="noopener">知识库</a>
          <a href="https://travel.sgao.cc" rel="noopener">旅行站</a>
          <a href="https://img.sgao.cc/admin/" rel="noopener">图片中心</a>
        </nav>

        <div className="topbar-actions">
          <button
            className={`account-pill account-pill--${statusTone}`}
            type="button"
            onClick={onOpenAccount}
            title={account.message}
          >
            {account.online ? <CloudIcon className="icon" /> : <CloudOffIcon className="icon" />}
            <span className="account-pill__dot" aria-hidden="true" />
            <span className="account-pill__label">{accountLabel}</span>
          </button>

          <button
            id="theme-toggle"
            className="theme-toggle"
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "切换到浅色模式" : "切换到深色模式"}
            title={theme === "dark" ? "切换到浅色模式" : "切换到深色模式"}
          >
            {theme === "dark" ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </div>
    </header>
  );
}
