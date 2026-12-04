import { requireOptionalNativeModule } from "expo";

export type GuardStatus = {
  active: boolean;
  remainingSec: number;
  totalSec: number;
  warnSec: number;
};

type PandaGuardNative = {
  hasOverlayPermission(): boolean;
  openOverlaySettings(): void;
  isAdminActive(): boolean;
  requestAdmin(): void;
  isDeviceSecure(): boolean;
  start(totalSec: number, warnSec: number): void;
  stop(): void;
  preview(): void;
  getStatus(): GuardStatus;
};

// null in Expo Go and the web preview: the native part exists only in the installed Android app.
export const PandaGuard = requireOptionalNativeModule<PandaGuardNative>("PandaGuard");
