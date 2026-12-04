import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, Text, View } from "react-native";

import { fonts, makeStyles, radius, spacing, useTheme } from "@/src/theme";

type Props = {
  id: string;
  title: string;
  hint: string;
  granted: boolean;
  actionLabel?: string;
  onPress?: () => void;
};

export function PermissionRow({ id, title, hint, granted, actionLabel = "Consenti", onPress }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.row} testID={`perm-${id}`}>
      <View style={[styles.dot, granted ? styles.dotOk : styles.dotTodo]}>
        <Ionicons name={granted ? "checkmark" : "ellipse-outline"} size={16} color={granted ? colors.onSuccess : colors.brandPrimary} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.hint}>{hint}</Text>
      </View>
      {!granted && onPress ? (
        <Pressable testID={`perm-${id}-button`} onPress={onPress} style={({ pressed }) => [styles.btn, pressed && styles.pressed]}>
          <Text style={styles.btnText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.md },
  dot: { width: 28, height: 28, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  dotOk: { backgroundColor: c.success },
  dotTodo: { backgroundColor: c.brandSecondary },
  flex: { flex: 1 },
  title: { fontFamily: fonts.textHeavy, fontSize: 15, color: c.onSurface },
  hint: { fontFamily: fonts.text, fontSize: 13, color: c.muted, marginTop: 2 },
  btn: {
    minHeight: 40,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: c.brandPrimary,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { transform: [{ scale: 0.95 }] },
  btnText: { fontFamily: fonts.textHeavy, fontSize: 14, color: c.onBrandPrimary },
}));
