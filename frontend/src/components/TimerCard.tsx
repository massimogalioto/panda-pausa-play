import Ionicons from "@react-native-vector-icons/ionicons";
import * as Haptics from "expo-haptics";
import { Pressable, Text, View } from "react-native";

import { fonts, makeStyles, radius, spacing, useTheme } from "@/src/theme";

type Props = {
  id: string;
  icon: "hourglass" | "notifications";
  title: string;
  hint: string;
  minutes: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
};

function stepFor(v: number, dir: 1 | -1) {
  const base = dir > 0 ? v : v - 1;
  return base < 10 ? 1 : 5;
}

export function formatMinutes(m: number) {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}

export function TimerCard({ id, icon, title, hint, minutes, min, max, onChange }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const change = (dir: 1 | -1) => {
    const next = Math.min(max, Math.max(min, minutes + dir * stepFor(minutes, dir)));
    if (next !== minutes) {
      Haptics.selectionAsync().catch(() => {});
      onChange(next);
    }
  };
  return (
    <View style={styles.card} testID={`${id}-card`}>
      <View style={styles.head}>
        <View style={styles.iconWrap}>
          <Ionicons name={icon} size={20} color={colors.brandPrimary} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.hint}>{hint}</Text>
        </View>
      </View>
      <View style={styles.row}>
        <Pressable
          testID={`${id}-decrease-button`}
          onPress={() => change(-1)}
          disabled={minutes <= min}
          style={({ pressed }) => [styles.step, pressed && styles.pressed, minutes <= min && styles.disabled]}
        >
          <Ionicons name="remove" size={26} color={colors.onBrandSecondary} />
        </Pressable>
        <Text style={styles.value} testID={`${id}-value`}>
          {formatMinutes(minutes)}
        </Text>
        <Pressable
          testID={`${id}-increase-button`}
          onPress={() => change(1)}
          disabled={minutes >= max}
          style={({ pressed }) => [styles.step, pressed && styles.pressed, minutes >= max && styles.disabled]}
        >
          <Ionicons name="add" size={26} color={colors.onBrandSecondary} />
        </Pressable>
      </View>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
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
  head: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: c.brandSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  flex: { flex: 1 },
  title: { fontFamily: fonts.display, fontSize: 18, color: c.onSurface },
  hint: { fontFamily: fonts.text, fontSize: 13, color: c.muted, marginTop: 2 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: spacing.lg },
  step: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: c.brandSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { transform: [{ scale: 0.92 }] },
  disabled: { opacity: 0.4 },
  value: { fontFamily: fonts.displayBold, fontSize: 30, color: c.onSurface },
}));
