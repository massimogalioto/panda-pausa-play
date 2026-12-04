import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import Animated, { ZoomIn, ZoomOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HeartTimer } from "@/src/components/HeartTimer";
import { usePandaAudio } from "@/src/hooks/usePandaAudio";
import { fonts, makeStyles, radius, spacing } from "@/src/theme";

/** In-app version of the floating panda (same look as the native Android overlay). */
export function PandaOverlay({ visible, seconds }: { visible: boolean; seconds: number }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  usePandaAudio(visible);
  if (!visible) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View
        entering={ZoomIn.springify().damping(12)}
        exiting={ZoomOut}
        style={[styles.box, { bottom: insets.bottom + 96 }]}
        testID="panda-overlay"
      >
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>È ora di fare una pausa!</Text>
        </View>
        <Image source={require("../../assets/images/panda.webp")} style={styles.panda} contentFit="contain" autoplay />
        <View style={styles.heart}>
          <HeartTimer seconds={seconds} size={84} testID="panda-overlay-timer" />
        </View>
      </Animated.View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  box: { position: "absolute", right: spacing.md, alignItems: "center" },
  bubble: {
    backgroundColor: c.surfaceSecondary,
    borderColor: c.borderStrong,
    borderWidth: 2,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.xs,
  },
  bubbleText: { fontFamily: fonts.textHeavy, fontSize: 14, color: c.brandPrimary },

  panda: { width: 130, height: 163 },
  heart: { marginTop: -14 },
}));
