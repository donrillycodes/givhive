import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import Animated from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCallback, useEffect, useState } from "react";
import { useRouter, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { donationApi, pledgeApi } from "../../lib/api";
import {
  COLORS as c,
  formatCurrency,
  formatDate,
  formatStatus,
} from "../../lib/utils";
import { isActive } from "../../lib/pledge";
import { useTabBarScrollHandler } from "../../lib/tabBarScroll";
import { useNavigationStore } from "../../store/authStore";
import { FoodPhoto } from "../../components/shared/FoodNeedCard";
import { Button } from "../../components/ui/Button";
import type { Donation, FoodPledge, PaginatedResponse } from "../../types";

type Entry = Omit<FoodPledge, "ngo" | "foodNeed"> & {
  ngo?: FoodPledge["ngo"];
  foodNeed: FoodPledge["foodNeed"] & {
    ngo?: FoodPledge["ngo"];
    dropOffAddress?: string;
    dropOffInstructions?: string;
    imageUrl?: string;
  };
};
function PledgeRow({ pledge: p }: { pledge: Entry }) {
  const router = useRouter();
  const ngo = p.foodNeed.ngo ?? p.ngo;
  const confirmed = p.status === "CONFIRMED";
  return (
    <TouchableOpacity
      style={s.card}
      accessibilityRole="button"
      onPress={() => router.push(`/food-need/${p.foodNeed.id}`)}
    >
      <View style={s.row}>
        <FoodPhoto item={p.foodNeed} style={s.thumb} />
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={s.bold}>{p.foodNeed.title}</Text>
          <Text style={s.body}>
            {p.quantityPledged} {p.foodNeed.unit} ·{" "}
            {p.dropOffDate
              ? formatDate(p.dropOffDate)
              : "Pledged " + formatDate(p.createdAt)}
          </Text>
        </View>
      </View>
      <View style={s.rule} />
      <View style={s.row}>
        <Text style={[s.bold, { flex: 1 }]}>{ngo?.name ?? "Organisation"}</Text>
        <Text
          style={[
            s.badge,
            p.status === "PENDING" && {
              color: "#8D431B",
              backgroundColor: c.accentLight,
            },
          ]}
        >
          {formatStatus(p.status)}
        </Text>
      </View>
      {p.status === "PENDING" && (
        <Text style={s.body}>Wait for confirmation before visiting.</Text>
      )}
      {confirmed && (
        <>
          <Text style={s.body}>
            {p.foodNeed.dropOffAddress ||
              "Open the request for drop-off details."}
          </Text>
          {!!p.foodNeed.dropOffInstructions && (
            <Text style={s.body}>{p.foodNeed.dropOffInstructions}</Text>
          )}
        </>
      )}
      {p.status === "FULFILLED" && (
        <Text style={s.body}>Your items arrived. Thank you!</Text>
      )}
    </TouchableOpacity>
  );
}

export default function ActivityScreen() {
  const router = useRouter();
  const { show } = useLocalSearchParams<{ show?: string }>();
  const { setActiveTabTitle, activityTab } = useNavigationStore();
  const [history, setHistory] = useState(activityTab === "donations");
  const scroll = useTabBarScrollHandler();
  useFocusEffect(
    useCallback(() => {
      setActiveTabTitle("Activity");
    }, [setActiveTabTitle]),
  );
  useEffect(() => {
    if (show) {
      setHistory(show === "history");
      router.setParams({ show: undefined });
    }
  }, [show, router]);
  const pledges = useInfiniteQuery({
    queryKey: ["my-pledges"],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) =>
      (await pledgeApi.getMyPledges({ page: pageParam, limit: 50 })).data
        .data as PaginatedResponse<Entry>,
    getNextPageParam: ({ meta }) =>
      meta.hasNextPage ? meta.page + 1 : undefined,
  });
  const donations = useQuery({
    queryKey: ["my-donations"],
    enabled: history,
    queryFn: async () =>
      (await donationApi.getMyDonations()).data
        .data as PaginatedResponse<Donation>,
  });
  const entries = pledges.data?.pages.flatMap((p) => p.items) ?? [];
  const active = entries.filter((p) => isActive(p.status));
  const groups = history
    ? [
        {
          title: "Past pledges",
          items: entries.filter((p) => !isActive(p.status)),
        },
      ]
    : [
        {
          title: "Awaiting confirmation",
          items: active.filter((p) => p.status === "PENDING"),
        },
        {
          title: "Upcoming drop-offs",
          items: active
            .filter((p) => p.status === "CONFIRMED")
            .sort((a, b) =>
              (a.dropOffDate ?? "~").localeCompare(b.dropOffDate ?? "~"),
            ),
        },
      ];
  return (
    <SafeAreaView style={s.page}>
      <Text style={s.title}>My activity</Text>
      <View style={[s.row, { marginHorizontal: 20, marginBottom: 16 }]}>
        {["Active", "History"].map((name, i) => {
          const selected = history === (i === 1);
          return (
            <TouchableOpacity
              key={name}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              style={[s.tab, selected && { backgroundColor: c.primaryDark }]}
              onPress={() => setHistory(i === 1)}
            >
              <Text style={[s.bold, selected && { color: c.surface }]}>
                {name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <Animated.ScrollView
        key={String(history)}
        onScroll={scroll}
        scrollEventThrottle={16}
        contentContainerStyle={s.content}
        refreshControl={
          <RefreshControl
            refreshing={pledges.isRefetching}
            onRefresh={() => {
              void pledges.refetch();
              if (history) void donations.refetch();
            }}
          />
        }
      >
        {pledges.isLoading ? (
          <ActivityIndicator color={c.primary} />
        ) : pledges.isError ? (
          <TouchableOpacity onPress={() => void pledges.refetch()}>
            <Text style={s.body}>Couldn’t load pledges. Tap to retry.</Text>
          </TouchableOpacity>
        ) : (
          groups.every((g) => !g.items.length) &&
          !pledges.hasNextPage && (
            <Text style={s.body}>
              {history ? "No past pledges yet." : "No active pledges yet."}
            </Text>
          )
        )}
        {groups.map(
          (g) =>
            g.items.length > 0 && (
              <View style={{ gap: 14 }} key={g.title}>
                <Text style={s.heading}>{g.title}</Text>
                {g.items.map((p) => (
                  <PledgeRow key={p.id} pledge={p} />
                ))}
              </View>
            ),
        )}
        {pledges.hasNextPage && (
          <Button
            variant="secondary"
            label="Load older pledges"
            loading={pledges.isFetchingNextPage}
            onPress={() => void pledges.fetchNextPage()}
          />
        )}
        {history && donations.isError && (
          <Text style={s.body}>
            Couldn’t load past donations. Pull down to retry.
          </Text>
        )}
        {history && !!donations.data?.items.length && (
          <>
            <Text style={s.heading}>Past cash donations</Text>
            {donations.data.items.map((d) => (
              <View key={d.id} style={s.card}>
                <Text style={s.bold}>
                  {d.ngo.name} · {formatCurrency(d.amount, d.currency)}
                </Text>
                <Text style={s.body}>
                  {formatDate(d.createdAt)} · {formatStatus(d.status)}
                </Text>
              </View>
            ))}
          </>
        )}
        <Button
          label="Explore more requests"
          variant="secondary"
          onPress={() =>
            router.navigate({
              pathname: "/(tabs)/discover",
              params: { tab: "needs" },
            })
          }
        />
      </Animated.ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  title: {
    margin: 20,
    fontSize: 34,
    fontWeight: "700",
    letterSpacing: -1.3,
    color: c.text,
  },
  heading: {
    fontSize: 20,
    fontWeight: "700",
    color: c.text,
    letterSpacing: -0.6,
  },
  content: { padding: 20, paddingBottom: 124, gap: 22 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  tab: {
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    borderRadius: 28,
    paddingHorizontal: 22,
    paddingVertical: 10,
  },
  card: {
    backgroundColor: c.surface,
    padding: 16,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 16,
    gap: 14,
  },
  thumb: { width: 68, height: 68, borderRadius: 11 },
  body: { fontSize: 14, lineHeight: 20, color: c.textSub },
  bold: { fontSize: 15, fontWeight: "600", color: c.text },
  rule: { height: 1, backgroundColor: c.border },
  badge: {
    fontSize: 12,
    fontWeight: "600",
    color: c.primary,
    backgroundColor: c.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    overflow: "hidden",
  },
});
