import Ionicons from "@react-native-vector-icons/ionicons";
import { StyleSheet, Text, View } from "react-native";

import { fonts, useTheme } from "@/src/theme";

export function formatTime(sec: number) {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}` : `${m}:${String(r).padStart(2, "0")}`;
}

export function HeartTimer({ seconds, size = 96, testID }: { seconds: number; size?: number; testID?: string }) {
  const { colors } = useTheme();
  const label = formatTime(seconds);
  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Ionicons name="heart" size={size} color={colors.brandPrimary} />
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={[styles.center, { paddingBottom: size * 0.1 }]}>
          <Text
            testID={testID}
            style={[styles.text, { color: colors.onBrandPrimary, fontSize: size * (label.length > 5 ? 0.17 : 0.22) }]}
          >
            {label}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", justifyContent: "center" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  text: { fontFamily: fonts.displayBold },
});
