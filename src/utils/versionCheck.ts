import { APP_VERSION } from "../config";

declare const __APP_BUILD_ID__: string;

interface VersionManifest {
  version: string;
  buildId: string;
}

interface UpdateGuardState {
  targetKey: string;
  attempts: number;
  lastAttemptAt: number;
}

const UPDATE_GUARD_STORAGE_KEY = "muse_relay_update_guard_v1";
const REFRESH_PARAM = "_v";
const CHECK_INTERVAL_MS = 60 * 1000;
const MIN_CHECK_GAP_MS = 15 * 1000;
const LOOP_COOLDOWN_MS = 15 * 1000;
const MAX_ATTEMPTS_WINDOW_MS = 2 * 60 * 1000;
const MAX_ATTEMPTS_PER_TARGET = 2;

let lastCheckedAt = 0;
let isChecking = false;
let isReloading = false;

function getCurrentBuildId(): string {
  return typeof __APP_BUILD_ID__ === "string" && __APP_BUILD_ID__
    ? __APP_BUILD_ID__
    : APP_VERSION;
}

function readGuardState(): UpdateGuardState | null {
  try {
    const raw = window.sessionStorage.getItem(UPDATE_GUARD_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UpdateGuardState>;
    if (
      typeof parsed.targetKey === "string" &&
      typeof parsed.attempts === "number" &&
      typeof parsed.lastAttemptAt === "number"
    ) {
      return parsed as UpdateGuardState;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeGuardState(state: UpdateGuardState): void {
  try {
    window.sessionStorage.setItem(
      UPDATE_GUARD_STORAGE_KEY,
      JSON.stringify(state)
    );
  } catch {
    // ignore storage errors
  }
}

function canAttemptReload(targetKey: string): boolean {
  const now = Date.now();
  const prev = readGuardState();
  if (!prev || prev.targetKey !== targetKey) {
    writeGuardState({ targetKey, attempts: 1, lastAttemptAt: now });
    return true;
  }

  if (now - prev.lastAttemptAt < LOOP_COOLDOWN_MS) {
    return false;
  }

  if (
    prev.attempts >= MAX_ATTEMPTS_PER_TARGET &&
    now - prev.lastAttemptAt < MAX_ATTEMPTS_WINDOW_MS
  ) {
    return false;
  }

  const nextAttempts =
    now - prev.lastAttemptAt >= MAX_ATTEMPTS_WINDOW_MS ? 1 : prev.attempts + 1;
  writeGuardState({
    targetKey,
    attempts: nextAttempts,
    lastAttemptAt: now,
  });
  return true;
}

async function clearRuntimeCaches(): Promise<void> {
  try {
    if ("caches" in window) {
      const keys = await window.caches.keys();
      await Promise.all(keys.map((key) => window.caches.delete(key)));
    }
  } catch {
    // ignore cache cleanup errors
  }

  try {
    if ("serviceWorker" in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((reg) => reg.unregister()));
    }
  } catch {
    // ignore service worker cleanup errors
  }
}

async function forceReloadPage(targetKey: string): Promise<void> {
  if (isReloading) return;
  if (!canAttemptReload(targetKey)) return;

  isReloading = true;
  await Promise.race([
    clearRuntimeCaches(),
    new Promise<void>((resolve) => window.setTimeout(resolve, 400)),
  ]);

  const url = new URL(window.location.href);
  url.searchParams.set(REFRESH_PARAM, String(Date.now()));
  window.location.replace(url.toString());
}

/**
 * 清除強制更新後網址列殘留的快取穿透參數，保持乾淨網址
 */
export function cleanRefreshQueryParam(): void {
  if (typeof window === "undefined") return;
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has(REFRESH_PARAM)) {
      url.searchParams.delete(REFRESH_PARAM);
      const nextUrl = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState(null, "", nextUrl || "/");
    }
  } catch {
    // ignore URL errors
  }
}

/**
 * 向同源伺服器抓取最新的 version.json，若發現與目前網頁版本或建置識別碼不一致即強制重整至最新版本
 */
export async function checkForAppUpdate(options?: {
  force?: boolean;
}): Promise<void> {
  if (typeof window === "undefined" || isChecking || isReloading) return;

  const now = Date.now();
  if (!options?.force && now - lastCheckedAt < MIN_CHECK_GAP_MS) {
    return;
  }

  isChecking = true;
  lastCheckedAt = now;

  try {
    const res = await fetch(`/version.json?t=${now}`, {
      method: "GET",
      cache: "no-store",
      headers: {
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
      },
    });

    if (!res.ok) return;

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) return;

    const remote = (await res.json()) as Partial<VersionManifest>;
    if (
      typeof remote.version !== "string" ||
      typeof remote.buildId !== "string" ||
      !remote.version ||
      !remote.buildId
    ) {
      return;
    }

    const currentBuildId = getCurrentBuildId();
    const hasNewVersion =
      remote.version !== APP_VERSION || remote.buildId !== currentBuildId;

    if (hasNewVersion) {
      await forceReloadPage(`${remote.version}::${remote.buildId}`);
    }
  } catch {
    // 網路暫時不穩時略過此次檢查，等待下次排程或視窗切回再檢查
  } finally {
    isChecking = false;
  }
}

/**
 * 啟動自動版本檢查與強制更新監聽（載入時、定期輪詢、切換分頁回來、Vite 資源載入失敗）
 */
export function initAutoVersionUpdate(): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  void checkForAppUpdate({ force: true });

  const intervalId = window.setInterval(() => {
    if (document.visibilityState === "visible") {
      void checkForAppUpdate();
    }
  }, CHECK_INTERVAL_MS);

  const handleVisibilityChange = () => {
    if (document.visibilityState === "visible") {
      void checkForAppUpdate();
    }
  };

  const handleFocus = () => {
    void checkForAppUpdate();
  };

  const handlePreloadError = () => {
    void forceReloadPage(`preload-error::${Date.now()}`);
  };

  document.addEventListener("visibilitychange", handleVisibilityChange);
  window.addEventListener("focus", handleFocus);
  window.addEventListener("vite:preloadError", handlePreloadError);

  return () => {
    window.clearInterval(intervalId);
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    window.removeEventListener("focus", handleFocus);
    window.removeEventListener("vite:preloadError", handlePreloadError);
  };
}
