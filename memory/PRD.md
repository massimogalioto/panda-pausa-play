# PandaPausa – PRD

## Problem statement (original, IT)
App Android per far smettere di usare il cellulare al figlio piccolo: il genitore imposta un timer generale e un timer di avviso, attiva l'app. Quando il bambino usa il telefono il timer scorre; a X minuti dalla fine appare un piccolo panda (animazione fornita, trasparente) in sovraimpressione con musichetta e vocina "È ora di fare una pausa", sotto un cuoricino con il tempo rimanente. Allo scadere il telefono va in standby e si blocca con il blocco di sistema (sblocco con impronta/codice/segno).

## User choices
- Tempo conta solo a schermo acceso (e sbloccato)
- Dopo lo sblocco il controllo resta spento
- Impostazioni protette dallo sblocco del telefono (expo-local-authentication)
- Voce generata con AI (gpt-4o-mini-tts, bundled mp3)

## Architecture
- Expo SDK 58 app, single screen (app/index.tsx), no backend usage.
- Local native module `modules/panda-guard` (Android/Kotlin, autolinked):
  - PandaGuardService: foreground service (specialUse), 1s tick, counts only when screen interactive & unlocked, shows overlay window (TYPE_APPLICATION_OVERLAY, not touchable) with AnimationDrawable panda (30 transparent webp frames) + HeartView countdown + speech bubble; MediaPlayer music loop + voice every 45s; at 0 → DevicePolicyManager.lockNow(), guard OFF.
  - PandaAdminReceiver (force-lock), PandaBootReceiver (restart after reboot), PandaState (SharedPreferences).
- Panda GIF background removed with rembg (checkerboard was baked into the GIF).
- Expo Go / web: module absent → in-app simulation (panda preview, countdown, simulated lock screen).

## Implemented (2026-12-04)
- Setup: total/warn steppers (persisted), permissions checklist (overlay, device admin, notifications, no-screen-lock warning), "Prova il panda", sticky "Attiva".
- Active screen: animated panda + heart timer, parent unlock → disattiva.
- Native overlay + system lock (needs APK build; not testable in Expo Go).

## Backlog
- P1: Daily schedule / automatic reactivation; multiple child profiles
- P2: Choose panda voice phrases; usage history stats
