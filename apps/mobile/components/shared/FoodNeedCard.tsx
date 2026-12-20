import { useState } from "react";
import {
  Image,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  type ImageStyle,
  type StyleProp,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS as c, getProgress } from "../../lib/utils";
import { remaining } from "../../lib/pledge";
import { ProgressBar } from "../ui/ProgressBar";
import type { FoodNeed } from "../../types";

type Item = Pick<FoodNeed, "itemName" | "title" | "imageUrl">;

function photo(item: Item) {
  const name = item.itemName || item.title;
  if (/\brice\b/i.test(name)) return require("../../assets/rice.jpg");
  if (/\bcarrots?\b/i.test(name)) return require("../../assets/carrots.jpg");
  if (
    /\btomato(es)?\b/i.test(name) &&
    /cann?ed|cans?\b|tinned/i.test(item.title + " " + name)
  )
    return require("../../assets/tomatoes.jpg");
  if (/\bbread\b/i.test(name)) return require("../../assets/bread.jpg");
  return null;
}

export function FoodPhoto({
  item,
  style,
}: {
  item: Item;
  style: StyleProp<ImageStyle>;
}) {
  const [failed, setFailed] = useState<string>();
  const uri = item.imageUrl;
  const source = uri && uri !== failed ? { uri } : photo(item);
  if (source)
    return (
      <Image
        source={source}
        style={style}
        resizeMode="cover"
        onError={() => setFailed(uri)}
      />
    );
  return (
    <View
      style={[
        styles.fallback,
        style as StyleProp<import("react-native").ViewStyle>,
      ]}
    >
      <Ionicons name="basket-outline" color={c.primary} size={32} />
    </View>
  );
}

export function FoodProgress({ need }: { need: FoodNeed }) {
  return (
    <>
      <ProgressBar
        height={6}
        percent={getProgress(need.quantityFulfilled, need.quantityRequired)}
        trackColor={c.border}
      />
      <View style={styles.row}>
        <Text style={styles.meta}>
          {need.quantityFulfilled} of {need.quantityRequired} {need.unit}{" "}
          pledged
        </Text>
        <Text style={styles.left}>{remaining(need)} left</Text>
      </View>
    </>
  );
}

interface FoodNeedCardProps {
  need: FoodNeed;
  onPress: () => void;
  variant?: "featured" | "compact" | "minimal";
}

export function FoodNeedCard({
  need,
  onPress,
  variant = "compact",
}: FoodNeedCardProps) {
  const featured = variant === "featured";
  return (
    <TouchableOpacity
      accessibilityRole="button"
      style={[
        styles.card,
        featured && styles.featured,
        variant === "minimal" && { marginBottom: 12 },
      ]}
      onPress={onPress}
    >
      <FoodPhoto
        item={need}
        style={[styles.photo, featured && { width: "32%", minHeight: 120 }]}
      />
      <View style={styles.body}>
        {need.isUrgent && (
          <Text style={styles.urgent}>
            {need.deadline
              ? "By " +
                new Date(need.deadline).toLocaleDateString("en-CA", {
                  month: "short",
                  day: "numeric",
                })
              : "Urgent"}
          </Text>
        )}
        <View style={styles.row}>
          <Text style={styles.title} numberOfLines={2}>
            {need.title}
          </Text>
          <Ionicons name="chevron-forward" color={c.textSub} size={14} />
        </View>
        <Text numberOfLines={1} style={styles.meta}>
          {need.ngo.name}
        </Text>
        <FoodProgress need={need} />
      </View>
    </TouchableOpacity>
  );
}
const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    padding: 11,
    gap: 13,
    backgroundColor: c.surface,
    borderColor: c.border,
    borderWidth: 1,
    borderRadius: 16,
  },
  featured: { marginHorizontal: 20, marginBottom: 10 },
  photo: { width: "26%", minHeight: 88, borderRadius: 11 },
  fallback: {
    backgroundColor: c.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { flex: 1, justifyContent: "center", gap: 7 },
  row: { flexDirection: "row", alignItems: "center", gap: 5 },
  title: {
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
    color: c.text,
    letterSpacing: -0.4,
  },
  urgent: { color: "#90441F", fontWeight: "600", fontSize: 12 },
  meta: { color: c.textSub, fontSize: 12, flexShrink: 1, flexGrow: 1 },
  left: { color: c.primary, fontSize: 12, fontWeight: "700" },
});
