import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, PermissionsAndroid, Platform } from "react-native";

import { PandaGuard } from "@/modules/panda-guard";

export const isNative = PandaGuard != null;

export type Perms = { overlay: boolean; admin: boolean; secure: boolean; notifications: boolean };

const NOTIF = "android.permission.POST_NOTIFICATIONS" as const;
const needsNotifPerm = Platform.OS === "android" && Number(Platform.Version) >= 33;
const PREVIEW_SEC = 12;

/**
 * Wraps the native Android guard. In Expo Go / web (no native module) it runs a
 * faithful in-app simulation so the flow can be tried end to end.
 */
export function useGuard() {
  const [active, setActive] = useState(false);
  const [remainingSec, setRemainingSec] = useState(0);
  const [warnSec, setWarnSec] = useState(0);
  const [demoLocked, setDemoLocked] = useState(false);
  const [previewSec, setPreviewSec] = useState(0);
  const [perms, setPerms] = useState<Perms>({ overlay: !isNative, admin: !isNative, secure: !isNative, notifications: true });
  const demo = useRef<{ remaining: number; warn: number } | null>(null);

  const refresh = useCallback(async () => {
    if (!PandaGuard) return;
    const s = PandaGuard.getStatus();
    setActive(s.active);
    setRemainingSec(Math.max(0, Math.ceil(s.remainingSec)));
    setWarnSec(s.warnSec);
    const notifications = needsNotifPerm ? await PermissionsAndroid.check(NOTIF) : true;
    setPerms({
      overlay: PandaGuard.hasOverlayPermission(),
      admin: PandaGuard.isAdminActive(),
      secure: PandaGuard.isDeviceSecure(),
      notifications,
    });
  }, []);

  useEffect(() => {
    refresh();
    const sub = AppState.addEventListener("change", (st) => st === "active" && refresh());
    return () => sub.remove();
  }, [refresh]);

  // Native: poll while active. Demo: tick the simulated timer.
  useEffect(() => {
    if (!active && previewSec <= 0) return;
    const id = setInterval(() => {
      if (previewSec > 0) setPreviewSec((p) => Math.max(0, p - 1));
      if (PandaGuard) {
        refresh();
        return;
      }
      const d = demo.current;
      if (!d) return;
      d.remaining -= 1;
      setRemainingSec(Math.max(0, d.remaining));
      if (d.remaining <= 0) {
        demo.current = null;
        setActive(false);
        setDemoLocked(true);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [active, previewSec, refresh]);

  const start = useCallback((totalSec: number, warn: number) => {
    setWarnSec(warn);
    setRemainingSec(totalSec);
    if (PandaGuard) {
      PandaGuard.start(totalSec, warn);
    } else {
      demo.current = { remaining: totalSec, warn };
    }
    setActive(true);
  }, []);

  const stop = useCallback(() => {
    PandaGuard?.stop();
    demo.current = null;
    setActive(false);
  }, []);

  const preview = useCallback(() => {
    PandaGuard?.preview();
    setPreviewSec(PREVIEW_SEC);
  }, []);

  const requestOverlay = useCallback(() => PandaGuard?.openOverlaySettings(), []);
  const requestAdmin = useCallback(() => PandaGuard?.requestAdmin(), []);
  const requestNotifications = useCallback(async () => {
    if (needsNotifPerm) await PermissionsAndroid.request(NOTIF);
    refresh();
  }, [refresh]);

  const warning = active && remainingSec <= warnSec;

  return {
    active,
    remainingSec,
    warnSec,
    warning,
    perms,
    previewSec,
    demoLocked,
    clearDemoLock: () => setDemoLocked(false),
    start,
    stop,
    preview,
    requestOverlay,
    requestAdmin,
    requestNotifications,
  };
}
