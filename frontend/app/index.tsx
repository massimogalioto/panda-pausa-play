import Ionicons from "@react-native-vector-icons/ionicons";
import { Image } from "expo-image";
import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HeartTimer } from "@/src/components/HeartTimer";
import { PandaOverlay } from "@/src/components/PandaOverlay";
import { PermissionRow } from "@/src/components/PermissionRow";
import { formatMinutes, TimerCard } from "@/src/components/TimerCard";
import { Toast } from "@/src/components/Toast";
import { isNative, useGuard } from "@/src/hooks/useGuard";
import { usePandaAudio } from "@/src/hooks/usePandaAudio";
import { parentUnlock } from "@/src/parentAuth";
import { fonts, makeStyles, radius, spacing, useTheme } from "@/src/theme";
import { storage } from "@/src/utils/storage";

export default function Index() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const g = useGuard();
  const [total, setTotal] = useState(30);
  const [warn, setWarn] = useState(5);
  const [toast, setToast] = useState<string | null>(null);
  const [parentOpen, setParentOpen] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    (async () => {
      setTotal((await storage.getItem("total_min", 30)) ?? 30);
      setWarn((await storage.getItem("warn_min", 5)) ?? 5);
    })();
  }, []);

  useEffect(() => {
    if (!g.active) setParentOpen(false);
  }, [g.active]);

  const showToast = (m: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(m);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  const changeTotal = (v: number) => {
    setTotal(v);
    storage.setItem("total_min", v);
    if (warn > v) {
      setWarn(v);
      storage.setItem("warn_min", v);
    }
  };
  const changeWarn = (v: number) => {
    setWarn(v);
    storage.setItem("warn_min", v);
  };

  const ready = g.perms.overlay && g.perms.admin;

  const activate = () => {
    if (!ready) {
      showToast("Prima concedi i permessi qui sopra");
      return;
    }
    g.start(total * 60, warn * 60);
    showToast("PandaPausa attivo! Ora puoi dare il telefono al bambino");
  };

  const preview = () => {
    if (isNative && !g.perms.overlay) {
      showToast("Consenti prima la sovrapposizione alle altre app");
      return;
    }
    g.preview();
  };

  const askParent = async () => {
    if (await parentUnlock()) setParentOpen(true);
    else showToast("Sblocco non riuscito");
  };

  const unlockDemo = async () => {
    if (await parentUnlock()) g.clearDemoLock();
  };

  // Simulation only: the active screen already shows the panda, so the floating one is for "Prova il panda".
  const showInAppPanda = !isNative && !g.active && g.previewSec > 0;
  const demoWarning = !isNative && g.warning;
  usePandaAudio(demoWarning);

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <Image source={require("../assets/images/panda.webp")} style={styles.logo} contentFit="contain" autoplay={false} />
        <View style={styles.flex}>
          <Text style={styles.brand} testID="app-title">
            PandaPausa
          </Text>
          <Text style={styles.tagline}>Una pausa gentile dallo schermo</Text>
        </View>
        <View style={[styles.statusPill, g.active ? styles.pillOn : styles.pillOff]} testID="status-pill">
          <Text style={[styles.statusText, g.active ? styles.pillOnText : styles.pillOffText]}>{g.active ? "Attivo" : "Spento"}</Text>
        </View>
      </View>

      {g.active ? (
        <ScrollView contentContainerStyle={[styles.activeContent, { paddingBottom: insets.bottom + spacing.xl }]}>
          <Animated.View entering={FadeIn} style={styles.activeHero}>
            {demoWarning ? (
              <View style={styles.bubble} testID="active-warning-bubble">
                <Text style={styles.bubbleText}>È ora di fare una pausa!</Text>
              </View>
            ) : null}
            <Image source={require("../assets/images/panda.webp")} style={styles.bigPanda} contentFit="contain" autoplay />
            <View style={styles.heartUp}>
              <HeartTimer seconds={g.remainingSec} size={130} testID="active-remaining-timer" />
            </View>
            <Text style={styles.activeTitle}>Il panda sta contando</Text>
            <Text style={styles.activeText}>
              Il tempo scorre solo quando lo schermo è acceso. A {formatMinutes(Math.round(g.warnSec / 60))} dalla fine
              arriva il panda, poi il telefono si blocca.
            </Text>
          </Animated.View>

          {parentOpen ? (
            <Animated.View entering={FadeInDown} style={styles.card} testID="parent-panel">
              <Text style={styles.cardTitle}>Area genitore</Text>
              <Text style={styles.cardHint}>Vuoi fermare il timer? Potrai riattivarlo quando vuoi.</Text>
              <Pressable testID="stop-guard-button" onPress={g.stop} style={({ pressed }) => [styles.cta, pressed && styles.pressed]}>
                <Ionicons name="stop-circle" size={22} color={colors.onBrandPrimary} />
                <Text style={styles.ctaText}>Disattiva PandaPausa</Text>
              </Pressable>
              <Pressable testID="close-parent-panel-button" onPress={() => setParentOpen(false)} style={styles.linkBtn}>
                <Text style={styles.linkText}>Lascia attivo</Text>
              </Pressable>
            </Animated.View>
          ) : (
            <Pressable testID="parent-unlock-button" onPress={askParent} style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
              <Ionicons name="finger-print" size={22} color={colors.onBrandSecondary} />
              <Text style={styles.secondaryText}>Sono il genitore</Text>
            </Pressable>
          )}
        </ScrollView>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.content}>
            {!isNative ? (
              <View style={styles.banner} testID="demo-banner">
                <Ionicons name="information-circle" size={22} color={colors.onWarning} />
                <Text style={styles.bannerText}>
                  Anteprima: qui il blocco è simulato. Il panda sopra le altre app e il blocco vero funzionano nell'app
                  Android installata.
                </Text>
              </View>
            ) : null}

            <Animated.View entering={FadeInDown.delay(50)}>
              <TimerCard
                id="total-timer"
                icon="hourglass"
                title="Tempo totale"
                hint="Quanto può usare il telefono"
                minutes={total}
                min={1}
                max={240}
                onChange={changeTotal}
              />
            </Animated.View>
            <Animated.View entering={FadeInDown.delay(120)}>
              <TimerCard
                id="warn-timer"
                icon="notifications"
                title="Avviso panda"
                hint="Minuti prima della fine in cui appare il panda"
                minutes={warn}
                min={1}
                max={Math.min(60, total)}
                onChange={changeWarn}
              />
            </Animated.View>

            {isNative ? (
              <Animated.View entering={FadeInDown.delay(190)} style={styles.card} testID="permissions-card">
                <Text style={styles.cardTitle}>Permessi</Text>
                <PermissionRow
                  id="overlay"
                  title="Mostra sopra le altre app"
                  hint="Serve per far apparire il panda"
                  granted={g.perms.overlay}
                  onPress={g.requestOverlay}
                />
                <View style={styles.divider} />
                <PermissionRow
                  id="admin"
                  title="Blocco dello schermo"
                  hint="Serve per bloccare il telefono a fine tempo"
                  granted={g.perms.admin}
                  onPress={g.requestAdmin}
                />
                <View style={styles.divider} />
                <PermissionRow
                  id="notifications"
                  title="Notifica di servizio"
                  hint="Tiene PandaPausa acceso in background"
                  granted={g.perms.notifications}
                  onPress={g.requestNotifications}
                />
                {!g.perms.secure ? (
                  <View style={styles.warnBox} testID="no-screen-lock-warning">
                    <Ionicons name="warning" size={18} color={colors.onWarning} />
                    <Text style={styles.warnText}>
                      Il telefono non ha un blocco schermo. Imposta impronta, PIN o segno nelle Impostazioni, altrimenti il
                      bambino potrà sbloccarlo da solo.
                    </Text>
                  </View>
                ) : null}
              </Animated.View>
            ) : null}

            <Pressable testID="preview-panda-button" onPress={preview} style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
              <Ionicons name="play-circle" size={22} color={colors.onBrandSecondary} />
              <Text style={styles.secondaryText}>Prova il panda</Text>
            </Pressable>
          </ScrollView>

          <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}>
            <Text style={styles.summary} testID="activation-summary">
              {formatMinutes(total)} in tutto · panda a {formatMinutes(warn)} dalla fine
            </Text>
            <Pressable
              testID="activate-guard-button"
              onPress={activate}
              style={({ pressed }) => [styles.cta, !ready && styles.ctaDisabled, pressed && styles.pressed]}
            >
              <Ionicons name="heart" size={22} color={colors.onBrandPrimary} />
              <Text style={styles.ctaText}>Attiva PandaPausa</Text>
            </Pressable>
          </View>
        </>
      )}

      <PandaOverlay visible={showInAppPanda} seconds={g.previewSec} />

      {g.demoLocked ? (
        <Animated.View entering={FadeIn} style={[styles.lockScreen, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.xl }]} testID="demo-lock-screen">
          <Ionicons name="lock-closed" size={64} color={colors.onSurfaceInverse} />
          <Text style={styles.lockTitle}>Telefono bloccato</Text>
          <Text style={styles.lockText}>
            Simulazione: sul telefono vero lo schermo si spegne e si blocca. Il genitore lo sblocca con impronta, codice o
            segno.
          </Text>
          <Pressable testID="demo-unlock-button" onPress={unlockDemo} style={({ pressed }) => [styles.cta, styles.lockBtn, pressed && styles.pressed]}>
            <Ionicons name="finger-print" size={22} color={colors.onBrandPrimary} />
            <Text style={styles.ctaText}>Sblocca</Text>
          </Pressable>
        </Animated.View>
      ) : null}

      <Toast message={toast} />
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  flex: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: c.surface,
    borderBottomWidth: 1,
    borderBottomColor: c.border,
  },
  logo: { width: 44, height: 56 },
  brand: { fontFamily: fonts.displayBold, fontSize: 26, color: c.brandPrimary },
  tagline: { fontFamily: fonts.text, fontSize: 13, color: c.onSurfaceTertiary },
  statusPill: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2, borderRadius: radius.pill },
  pillOn: { backgroundColor: c.success },
  pillOff: { backgroundColor: c.surfaceTertiary },
  statusText: { fontFamily: fonts.textHeavy, fontSize: 12 },
  pillOnText: { color: c.onSuccess },
  pillOffText: { color: c.onSurfaceTertiary },
  content: { padding: spacing.lg, gap: spacing.lg },
  banner: {
    flexDirection: "row",
    gap: spacing.sm,
    backgroundColor: c.warning,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: "flex-start",
  },
  bannerText: { flex: 1, fontFamily: fonts.textBold, fontSize: 13, color: c.onWarning },
  card: {
    backgroundColor: c.surfaceSecondary,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: c.border,
    shadowColor: c.brandPrimary,
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  cardTitle: { fontFamily: fonts.display, fontSize: 18, color: c.onSurface },
  cardHint: { fontFamily: fonts.text, fontSize: 14, color: c.muted, marginTop: spacing.xs, marginBottom: spacing.lg },
  divider: { height: 1, backgroundColor: c.divider },
  warnBox: {
    flexDirection: "row",
    gap: spacing.sm,
    backgroundColor: c.warning,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  warnText: { flex: 1, fontFamily: fonts.textBold, fontSize: 13, color: c.onWarning },
  secondary: {
    minHeight: 56,
    borderRadius: radius.pill,
    backgroundColor: c.brandSecondary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  secondaryText: { fontFamily: fonts.textHeavy, fontSize: 16, color: c.onBrandSecondary },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: c.surface,
    borderTopWidth: 1,
    borderTopColor: c.border,
    gap: spacing.sm,
  },
  summary: { fontFamily: fonts.textBold, fontSize: 13, color: c.muted, textAlign: "center" },
  cta: {
    minHeight: 58,
    borderRadius: radius.pill,
    backgroundColor: c.brandPrimary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    shadowColor: c.brandPrimary,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  ctaDisabled: { opacity: 0.55 },
  ctaText: { fontFamily: fonts.displayBold, fontSize: 18, color: c.onBrandPrimary },
  pressed: { transform: [{ scale: 0.97 }] },
  linkBtn: { minHeight: 48, alignItems: "center", justifyContent: "center", marginTop: spacing.xs },
  linkText: { fontFamily: fonts.textBold, fontSize: 15, color: c.muted },
  activeContent: { padding: spacing.lg, gap: spacing.xl },
  activeHero: { alignItems: "center", paddingTop: spacing.lg },
  bubble: {
    backgroundColor: c.surfaceSecondary,
    borderColor: c.borderStrong,
    borderWidth: 2,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  bubbleText: { fontFamily: fonts.textHeavy, fontSize: 16, color: c.brandPrimary },
  bigPanda: { width: 200, height: 251 },
  heartUp: { marginTop: -24 },
  activeTitle: { fontFamily: fonts.displayBold, fontSize: 24, color: c.onSurface, marginTop: spacing.md },
  activeText: {
    fontFamily: fonts.text,
    fontSize: 15,
    color: c.onSurfaceTertiary,
    textAlign: "center",
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    lineHeight: 22,
  },
  lockScreen: {
    ...{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
    backgroundColor: c.surfaceInverse,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  lockTitle: { fontFamily: fonts.displayBold, fontSize: 28, color: c.onSurfaceInverse },
  lockText: { fontFamily: fonts.text, fontSize: 15, color: c.onSurfaceInverse, textAlign: "center", lineHeight: 22, opacity: 0.85 },
  lockBtn: { alignSelf: "stretch", marginTop: spacing.lg },
}));
