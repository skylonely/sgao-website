import type { AccountState } from "../lib/account-sync";
import { keepLocalConflictVersion, useRemoteConflictVersion } from "../lib/account-sync";
import { activatePwaUpdate, type PwaState } from "../lib/pwa";

type BannerProps = {
  account: AccountState;
  pwa: PwaState;
};

/**
 * Urgent top banner placed right below the topbar:
 * only shown for sync conflicts, offline mode, or a ready PWA update.
 */
export function TopStatusBanner({ account, pwa }: BannerProps) {
  if (account.conflict) {
    return (
      <aside className="status-banner status-banner--conflict" role="alert">
        <div className="status-banner__inner">
          <span>另一台设备已更新云端清单，请选择要保留的版本：</span>
          <div className="status-banner__actions">
            <button className="btn btn--secondary btn--sm" type="button" onClick={useRemoteConflictVersion}>
              使用云端
            </button>
            <button className="btn btn--primary btn--sm" type="button" onClick={keepLocalConflictVersion}>
              保留本机
            </button>
          </div>
        </div>
      </aside>
    );
  }

  const showOffline = !account.online;
  const showUpdate = pwa.updateReady;
  if (!showOffline && !showUpdate) return null;

  const message = showOffline
    ? "当前处于离线状态，勾选和编辑会保存在本机并在联网后自动同步。"
    : "SGAO Todo 有新版本可用，点击即可更新。";

  return (
    <aside
      className={`status-banner ${showOffline ? "status-banner--offline" : ""}`}
      aria-live="polite"
    >
      <div className="status-banner__inner">
        <span>{message}</span>
        {showUpdate && (
          <div className="status-banner__actions">
            <button className="btn btn--primary btn--sm" type="button" onClick={activatePwaUpdate}>
              立即更新
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
