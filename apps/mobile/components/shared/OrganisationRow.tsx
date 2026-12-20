import { TouchableOpacity, Text, View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { COLORS as c, formatCategory } from "../../lib/utils";
import { NGOAvatar } from "./NGOAvatar";
import type { NGO } from "../../types";

export function OrganisationRow({
  ngo,
}: {
  ngo: NGO & { _count?: { foodNeeds: number } };
}) {
  const router = useRouter();
  const count = ngo._count?.foodNeeds;
  return (
    <TouchableOpacity
      accessibilityRole="button"
      style={s.card}
      onPress={() => router.push(`/ngo/${ngo.slug}`)}
    >
      <NGOAvatar name={ngo.name} logoUrl={ngo.logoUrl} />
      <View style={{ flex: 1, gap: 6 }}>
        <Text style={s.name}>
          {ngo.name}{" "}
          <Ionicons
            name="checkmark-circle-outline"
            size={15}
            color={c.primary}
          />
        </Text>
        <Text style={s.info}>
          {ngo.city || formatCategory(ngo.category)}
          {count != null &&
            `  ·  ${count} open request${count === 1 ? "" : "s"}`}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={c.textSub} />
    </TouchableOpacity>
  );
}
const s = StyleSheet.create({
  card: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderColor: c.border,
    borderWidth: 1,
    flexDirection: "row",
    padding: 14,
    alignItems: "center",
    gap: 12,
  },
  name: { fontSize: 16, fontWeight: "700", color: c.text },
  info: { fontSize: 13, color: c.textSub },
});
