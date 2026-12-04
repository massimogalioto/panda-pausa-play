import { Text } from "react-native";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { fonts, makeStyles, radius, spacing } from "@/src/theme";

export function Toast({ message }: { message: string | null }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  if (!message) return null;
  return (
    <Animated.View entering={FadeInUp} exiting={FadeOutUp} style={[styles.toast, { top: insets.top + 92 }]} testID="toast">
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
}

const useStyles = makeStyles((c) => ({
  toast: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    backgroundColor: c.surfaceInverse,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  text: { fontFamily: fonts.textBold, fontSize: 14, color: c.onSurfaceInverse, textAlign: "center" },
}));
