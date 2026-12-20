import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Image,
} from "react-native";
import Animated from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore, useNavigationStore } from "../../store/authStore";
import { ngoApi, foodNeedApi, updateApi, notificationApi } from "../../lib/api";
import { COLORS as c, formatRelativeTime } from "../../lib/utils";
import { useTabBarScrollHandler } from "../../lib/tabBarScroll";
import { SectionHeader } from "../../components/shared/SectionHeader";
import { BrandLogo } from "../../components/shared/BrandLogo";
import { OrganisationRow } from "../../components/shared/OrganisationRow";
import { FoodNeedCard } from "../../components/shared/FoodNeedCard";
import type { NGO, FoodNeed, NGOUpdate, PaginatedResponse } from "../../types";
import { CASH_DONATIONS_ENABLED } from "../../lib/features";

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setTitle = useNavigationStore((s) => s.setActiveTabTitle);
  const scroll = useTabBarScrollHandler();
  useFocusEffect(
    useCallback(() => {
      setTitle("Home");
    }, [setTitle]),
  );
  const ngos = useQuery({
    queryKey: ["featured-ngos"],
    queryFn: async () =>
      (await ngoApi.getAll({ limit: 3 })).data.data as PaginatedResponse<NGO>,
  });
  // The service sorts urgent requests first. Its unfiltered total includes all open requests.
  const needs = useQuery({
    queryKey: ["all-needs", "home"],
    queryFn: async () =>
      (await foodNeedApi.getAll({ limit: 3 })).data
        .data as PaginatedResponse<FoodNeed>,
  });
  const updates = useQuery({
    queryKey: ["recent-updates"],
    queryFn: async () =>
      (await updateApi.getAll({ limit: 5 })).data
        .data as PaginatedResponse<NGOUpdate>,
  });
  const unread = useQuery({
    queryKey: ["unread-count"],
    queryFn: async () =>
      (await notificationApi.getUnreadCount()).data.data.count as number,
  });
  const queries = [ngos, needs, updates, unread];
  const search = (tab: "needs" | "ngos" | "urgent") =>
    router.navigate({ pathname: "/(tabs)/discover", params: { tab } });
  const list = needs.data?.items ?? [];
  const urgent = list.filter((n) => n.isUrgent);
  const actions: [
    React.ComponentProps<typeof Ionicons>["name"],
    string,
    () => void,
  ][] = [
    ["basket-outline", "Pledge food", () => search("needs")],
    [
      "heart-outline",
      "My activity",
      () =>
        router.navigate({
          pathname: "/(tabs)/activity",
          params: { show: "active" },
        }),
    ],
    ["business-outline", "NGOs", () => search("ngos")],
  ];
  if (CASH_DONATIONS_ENABLED)
    actions.push(["gift-outline", "Donate", () => search("ngos")]);
  return (
    <SafeAreaView style={s.page}>
      <Animated.ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        onScroll={scroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={queries.some((q) => q.isRefetching)}
            onRefresh={() => queries.forEach((q) => void q.refetch())}
            tintColor={c.primary}
          />
        }
      >
        <View style={s.header}>
          <View style={s.row}>
            <BrandLogo width={128} />
            <TouchableOpacity
              style={s.bell}
              accessibilityLabel={
                unread.data ? "Notifications, unread messages" : "Notifications"
              }
              onPress={() => router.push("/notifications")}
            >
              <Ionicons name="notifications-outline" size={22} color={c.text} />
              {!!unread.data && <View style={s.dot} />}
            </TouchableOpacity>
          </View>
          <View style={s.row}>
            <Text style={s.greeting} numberOfLines={2}>
              Hello{user?.firstName ? ", " + user.firstName : ""}
            </Text>
            <Text style={s.city}>
              <Ionicons name="location-outline" size={15} /> Winnipeg, MB
            </Text>
          </View>
          <View style={s.impact}>
            <Image
              source={require("../../assets/community.jpg")}
              style={s.cover}
            />
            <View style={s.stats}>
              <Text style={s.label}>In your community</Text>
              <View style={s.row}>
                {[
                  [ngos.data?.meta.total, "Reviewed\norganisations"],
                  [needs.data?.meta.total, "Open food\nrequests"],
                ].map(([value, label], i) => (
                  <View key={label} style={[{ flex: 1 }, i === 1 && s.divider]}>
                    <Text style={s.number}>{value ?? "—"}</Text>
                    <Text style={s.caption}>{label}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
          <View style={s.row}>
            {actions.map(([icon, label, go]) => (
              <TouchableOpacity key={label} style={s.action} onPress={go}>
                <Ionicons name={icon} size={23} color={c.primaryDark} />
                <Text style={s.actionLabel}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <SectionHeader
          title={urgent.length ? "Urgent needs" : "Open food needs"}
          onSeeAll={() => search(urgent.length ? "urgent" : "needs")}
        />
        {needs.isLoading ? (
          <ActivityIndicator color={c.primary} />
        ) : !list.length ? (
          <Text style={s.message}>
            {needs.isError
              ? "Couldn’t load requests. Pull down to retry."
              : "No open food requests right now."}
          </Text>
        ) : (
          (urgent.length ? urgent : list).map((need) => (
            <FoodNeedCard
              key={need.id}
              need={need}
              variant="featured"
              onPress={() => router.push(`/food-need/${need.id}`)}
            />
          ))
        )}
        <View style={{ height: 14 }} />
        <SectionHeader
          title="Featured organisations"
          onSeeAll={() => search("ngos")}
        />
        <View style={s.group}>
          {ngos.isLoading ? (
            <ActivityIndicator color={c.primary} />
          ) : ngos.data?.items.length ? (
            ngos.data.items.map((ngo) => (
              <OrganisationRow key={ngo.id} ngo={ngo} />
            ))
          ) : (
            <Text>
              {ngos.isError
                ? "Couldn’t load organisations. Pull down to retry."
                : "No organisations available."}
            </Text>
          )}
        </View>
        <SectionHeader title="Latest updates" />
        <View style={s.group}>
          {updates.isLoading ? (
            <ActivityIndicator color={c.primary} />
          ) : updates.data?.items.length ? (
            updates.data.items.map((u) => (
              <TouchableOpacity
                key={u.id}
                style={s.update}
                onPress={() => router.push(`/update/${u.id}`)}
              >
                <Text style={s.city}>
                  {u.ngo.name} ·{" "}
                  {formatRelativeTime(u.publishedAt ?? u.createdAt)}
                </Text>
                <Text style={s.headline}>{u.title}</Text>
                {!!u.summary && (
                  <Text numberOfLines={2} style={{ color: c.textSub }}>
                    {u.summary}
                  </Text>
                )}
              </TouchableOpacity>
            ))
          ) : (
            <Text>
              {updates.isError
                ? "Couldn’t load updates. Pull down to retry."
                : "No updates yet."}
            </Text>
          )}
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  header: { paddingHorizontal: 20, paddingTop: 8, gap: 16, marginBottom: 22 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 9,
  },
  bell: {
    width: 42,
    height: 42,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
  },
  dot: {
    position: "absolute",
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: c.accent,
    right: 3,
    top: 2,
  },
  greeting: {
    fontSize: 27,
    fontWeight: "700",
    letterSpacing: -1,
    color: c.text,
    flex: 1,
  },
  city: { color: c.primaryDark, fontSize: 13, fontWeight: "500" },
  impact: {
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: c.primaryDark,
  },
  cover: { position: "absolute", height: "100%", width: "39%", right: 0 },
  stats: {
    width: "65%",
    padding: 15,
    gap: 12,
    backgroundColor: c.primaryDark,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
  },
  label: { color: c.surface, fontSize: 14, fontWeight: "500" },
  number: {
    color: c.surface,
    fontSize: 30,
    fontWeight: "700",
    letterSpacing: -1,
  },
  caption: { color: c.primaryLight, fontSize: 11, lineHeight: 15 },
  divider: { borderLeftWidth: 1, borderColor: "#FFFFFF50", paddingLeft: 12 },
  action: {
    flex: 1,
    minHeight: 76,
    padding: 6,
    gap: 7,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 14,
    backgroundColor: c.surface,
  },
  actionLabel: {
    textAlign: "center",
    color: c.text,
    fontSize: 13,
    fontWeight: "600",
  },
  group: { marginHorizontal: 20, gap: 10, marginBottom: 22 },
  message: { marginHorizontal: 20, color: c.textSub },
  update: {
    backgroundColor: c.surface,
    borderRadius: 16,
    borderColor: c.border,
    borderWidth: 1,
    padding: 15,
    gap: 7,
  },
  headline: { fontSize: 17, color: c.text, fontWeight: "700" },
});
