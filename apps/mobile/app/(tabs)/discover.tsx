import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import Animated from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useInfiniteQuery } from "@tanstack/react-query";
import { ngoApi, foodNeedApi } from "../../lib/api";
import { useNavigationStore } from "../../store/authStore";
import { COLORS as c } from "../../lib/utils";
import { useTabBarScrollHandler } from "../../lib/tabBarScroll";
import { OrganisationRow } from "../../components/shared/OrganisationRow";
import { FoodNeedCard } from "../../components/shared/FoodNeedCard";
import type {
  NGO,
  FoodNeed,
  PaginatedResponse,
  PaginationMeta,
} from "../../types";

const choices = [
  "All",
  "Urgent",
  "Grains",
  "Canned goods",
  "Pasta",
  "Condiments",
  "Beverages",
  "Other",
] as const;
type Filter = (typeof choices)[number];
const nextPage = ({ meta }: { meta: PaginationMeta }) =>
  meta.hasNextPage ? meta.page + 1 : undefined;

export default function DiscoverScreen() {
  const router = useRouter();
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const title = useNavigationStore((s) => s.setActiveTabTitle);
  const [organisations, setOrganisations] = useState(tab === "ngos");
  const [filter, setFilter] = useState<Filter>(
    tab === "urgent" ? "Urgent" : "All",
  );
  const [search, setSearch] = useState("");
  const scroll = useTabBarScrollHandler();
  useFocusEffect(
    useCallback(() => {
      title("Search");
    }, [title]),
  );
  useEffect(() => {
    if (!tab) return;
    setOrganisations(tab === "ngos");
    setFilter(tab === "urgent" ? "Urgent" : "All");
    setSearch("");
    router.setParams({ tab: undefined });
  }, [tab, router]);
  const term = search.trim();
  const ngos = useInfiniteQuery({
    queryKey: ["all-ngos", term],
    initialPageParam: 1,
    getNextPageParam: nextPage,
    enabled: organisations,
    queryFn: async ({ pageParam }) =>
      (await ngoApi.getAll({ search: term || undefined, page: pageParam })).data
        .data as PaginatedResponse<NGO>,
  });
  const needs = useInfiniteQuery({
    queryKey: ["all-needs", term, filter],
    initialPageParam: 1,
    getNextPageParam: nextPage,
    enabled: !organisations,
    queryFn: async ({ pageParam }) =>
      (
        await foodNeedApi.getAll({
          search: term || undefined,
          page: pageParam,
          isUrgent: filter === "Urgent" || undefined,
          category:
            filter === "Urgent" || filter === "All"
              ? undefined
              : filter.toUpperCase().replace(" ", "_"),
        })
      ).data.data as PaginatedResponse<FoodNeed>,
  });
  const results = organisations ? ngos : needs;
  return (
    <SafeAreaView style={s.page}>
      <Text style={s.title}>Search</Text>
      <View style={s.search}>
        <Ionicons name="search-outline" size={20} color={c.textSub} />
        <TextInput
          style={s.input}
          value={search}
          onChangeText={setSearch}
          placeholder={
            organisations ? "Find an organisation" : "Search food needs"
          }
          placeholderTextColor={c.textSub}
          returnKeyType="search"
        />
        {!!search && (
          <TouchableOpacity
            hitSlop={10}
            accessibilityLabel="Clear search"
            onPress={() => setSearch("")}
          >
            <Ionicons name="close-circle" size={19} color={c.textSub} />
          </TouchableOpacity>
        )}
      </View>
      <View style={s.tabs}>
        {["Food needs", "Organisations"].map((label, i) => {
          const selected = organisations === (i === 1);
          return (
            <TouchableOpacity
              key={label}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              style={[s.tab, selected && s.selected]}
              onPress={() => {
                if (!selected) {
                  setOrganisations(i === 1);
                  setSearch("");
                }
              }}
            >
              <Text style={[s.text, selected && { color: c.primaryDark }]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {!organisations && (
        <ScrollView
          horizontal
          style={{ flexGrow: 0, flexShrink: 0 }}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.filters}
        >
          {choices.map((f) => (
            <TouchableOpacity
              key={f}
              accessibilityState={{ selected: filter === f }}
              hitSlop={4}
              onPress={() => setFilter(f)}
              style={[s.chip, filter === f && s.active]}
            >
              <Text style={[s.chipText, filter === f && { color: c.surface }]}>
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
      <Animated.ScrollView
        key={String(organisations) + filter + term}
        onScroll={scroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={s.list}
      >
        {results.isLoading ? (
          <ActivityIndicator color={c.primary} />
        ) : results.data?.pages[0].items.length ? (
          organisations ? (
            ngos.data?.pages
              .flatMap((p) => p.items)
              .map((ngo) => <OrganisationRow ngo={ngo} key={ngo.id} />)
          ) : (
            needs.data?.pages
              .flatMap((p) => p.items)
              .map((need) => (
                <FoodNeedCard
                  key={need.id}
                  need={need}
                  onPress={() => router.push(`/food-need/${need.id}`)}
                />
              ))
          )
        ) : (
          !results.isError && (
            <Text style={s.text}>
              {organisations
                ? "No organisations found."
                : "No matching food requests."}
            </Text>
          )
        )}
        {results.isError ? (
          <TouchableOpacity onPress={() => void results.refetch()}>
            <Text style={s.text}>Couldn’t load results. Tap to retry.</Text>
          </TouchableOpacity>
        ) : (
          results.hasNextPage && (
            <TouchableOpacity
              disabled={results.isFetchingNextPage}
              onPress={() => void results.fetchNextPage()}
            >
              <Text style={s.text}>
                {results.isFetchingNextPage ? "Loading…" : "Show more"}
              </Text>
            </TouchableOpacity>
          )
        )}
      </Animated.ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  title: {
    fontSize: 34,
    fontWeight: "700",
    letterSpacing: -1.4,
    color: c.text,
    margin: 20,
  },
  search: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 13,
    backgroundColor: c.surface,
    gap: 10,
    paddingHorizontal: 14,
  },
  input: { flex: 1, minHeight: 50, fontSize: 16, color: c.text },
  tabs: {
    flexDirection: "row",
    backgroundColor: c.surfaceAlt,
    borderRadius: 14,
    padding: 4,
    margin: 20,
  },
  tab: { flex: 1, borderRadius: 11, minHeight: 42, justifyContent: "center" },
  selected: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
  },
  text: {
    fontSize: 15,
    fontWeight: "600",
    color: c.textSub,
    textAlign: "center",
    paddingVertical: 8,
  },
  filters: { gap: 9, paddingHorizontal: 20, paddingVertical: 4 },
  chip: {
    borderRadius: 24,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  active: { backgroundColor: c.primaryDark, borderColor: c.primaryDark },
  chipText: { fontSize: 13, fontWeight: "600", color: c.text },
  list: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 126, gap: 14 },
});
