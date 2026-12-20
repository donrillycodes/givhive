import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useRef } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { foodNeedApi } from "../../lib/api";
import { COLORS as c, formatDate } from "../../lib/utils";
import { canPledge, proposedTime, remaining } from "../../lib/pledge";
import { Button } from "../../components/ui/Button";
import { FoodPhoto, FoodProgress } from "../../components/shared/FoodNeedCard";
import { SafetyActions } from "../../components/safety/SafetyActions";
import type { FoodNeed } from "../../types";

type RequestDetails = FoodNeed & {
  quantityReceived?: number;
  ngo: FoodNeed["ngo"] & { address?: string };
};
type Stage = "details" | "form" | "review" | "sent";
const titles = {
  details: "Food request",
  form: "Your pledge",
  review: "Review pledge",
  sent: "Pledge sent",
};

export default function FoodNeedScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const client = useQueryClient();
  const [stage, setStage] = useState<Stage>("details");
  const [amount, setAmount] = useState("1");
  const [notes, setNotes] = useState("");
  const [day, setDay] = useState<Date>();
  const [picker, setPicker] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const quantity = Number(amount);
  const query = useQuery({
    queryKey: ["food-need", id],
    queryFn: async () =>
      (await foodNeedApi.getOne(id)).data.data.foodNeed as RequestDetails,
  });
  const need = query.data;
  const mutation = useMutation({
    mutationFn: (date: Date | undefined) =>
      foodNeedApi.pledge({
        foodNeedId: id,
        quantityPledged: quantity,
        notes: notes.trim() || undefined,
        dropOffDate: date?.toISOString(),
      }),
    onSuccess: () => {
      setError("");
      setStage("sent");
      for (const key of [
        "food-need",
        "my-pledges",
        "all-needs",
        "ngo-needs",
        "featured-ngos",
        "all-ngos",
      ])
        void client.invalidateQueries({ queryKey: [key] });
    },
    onError: (failure: { response?: { data?: { message?: string } } }) => {
      submitting.current = false;
      setError(
        failure.response?.data?.message ??
          "Couldn’t confirm your pledge. Check My activity before retrying.",
      );
      void query.refetch();
    },
  });
  const change = (to: Stage) => {
    setStage(to);
    setPicker(false);
    setError("");
  };
  const back = () => {
    if (stage === "review") change("form");
    else if (stage === "form") change("details");
    else if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/home");
  };
  const advance = () => {
    if (!need || submitting.current) return;
    if (!canPledge(need, quantity)) {
      setError("Choose a whole number within the amount still needed.");
      return;
    }
    const date = day ? proposedTime(day, need.deadline) : undefined;
    if (date === null) {
      setError(
        "Choose another date before the deadline or clear your proposed date.",
      );
      return;
    }
    if (stage === "form") change("review");
    else if (stage === "review") {
      submitting.current = true;
      mutation.mutate(date);
    }
  };
  const dateLabel = day ? formatDate(day) : "Arrange with organisation";
  const address =
    need?.dropOffAddress ||
    need?.ngo.address ||
    "Confirm with the organisation";
  const available = need && canPledge(need, 1);
  const header = (
    <View style={s.header}>
      <TouchableOpacity
        disabled={mutation.isPending}
        onPress={back}
        style={s.back}
        accessibilityLabel="Back"
      >
        <Ionicons name="arrow-back" size={20} color={c.text} />
      </TouchableOpacity>
      <Text style={s.label}>{titles[stage]}</Text>
      <View style={{ width: 42 }} />
    </View>
  );
  if (!need)
    return (
      <SafeAreaView style={s.page}>
        {header}
        {query.isLoading ? (
          <ActivityIndicator color={c.primary} />
        ) : (
          <Button
            variant="secondary"
            label="Couldn’t load request. Retry"
            onPress={() => void query.refetch()}
          />
        )}
      </SafeAreaView>
    );
  const left = remaining(need);
  const summary = (
    <View style={s.row}>
      <FoodPhoto item={need} style={s.thumb} />
      <View style={{ flex: 1, gap: 5 }}>
        <Text style={s.label}>{need.title}</Text>
        <Text style={s.body}>
          {stage === "form" ? need.ngo.name : quantity + " " + need.unit}
        </Text>
      </View>
    </View>
  );
  return (
    <SafeAreaView style={s.page}>
      {stage !== "sent" && header}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          key={stage}
          contentContainerStyle={s.content}
          keyboardShouldPersistTaps="handled"
        >
          {stage === "details" && (
            <>
              <View>
                <FoodPhoto item={need} style={s.hero} />
                {need.isUrgent && <Text style={s.urgent}>◷ Urgent</Text>}
              </View>
              <View style={{ gap: 8 }}>
                <Text style={s.title}>{need.title}</Text>
                <TouchableOpacity
                  style={s.row}
                  onPress={() => router.push(`/ngo/${need.ngo.slug}`)}
                >
                  <Text style={s.link}>{need.ngo.name}</Text>
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={c.primary}
                  />
                </TouchableOpacity>
              </View>
              <View style={{ gap: 8 }}>
                <FoodProgress need={need} />
                {need.quantityReceived != null && (
                  <Text style={s.body}>
                    {need.quantityReceived} {need.unit} received
                  </Text>
                )}
              </View>
              {!!need.description && (
                <Text style={s.body}>{need.description}</Text>
              )}
              <View style={s.rule} />
              {need.deadline && (
                <View style={s.row}>
                  <Ionicons
                    name="calendar-outline"
                    size={22}
                    color={c.primary}
                  />
                  <Text style={s.label}>
                    Needed by {formatDate(need.deadline)}
                  </Text>
                </View>
              )}
              <View style={s.row}>
                <Ionicons name="location-outline" size={22} color={c.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={s.label}>{address}</Text>
                  {!!need.dropOffInstructions && (
                    <Text style={s.body}>{need.dropOffInstructions}</Text>
                  )}
                </View>
              </View>
              <SafetyActions
                targetType="FOOD_NEED"
                targetId={need.id}
                ngoId={need.ngo.id}
              />
            </>
          )}
          {stage === "form" && (
            <>
              {summary}
              <View style={s.rule} />
              <View style={{ gap: 6 }}>
                <Text style={s.heading}>How much can you give?</Text>
                <Text style={s.body}>
                  Up to {left} {need.unit} still needed
                </Text>
              </View>
              <View style={[s.card, s.row]}>
                <TouchableOpacity
                  style={s.step}
                  disabled={quantity <= 1}
                  accessibilityLabel="Decrease quantity"
                  onPress={() => setAmount(String(Math.max(1, quantity - 1)))}
                >
                  <Ionicons name="remove" size={22} color={c.primaryDark} />
                </TouchableOpacity>
                <TextInput
                  accessibilityLabel="Quantity"
                  keyboardType="number-pad"
                  value={amount}
                  onChangeText={(v) => {
                    if (/^\d*$/.test(v)) {
                      setAmount(v);
                      setError("");
                    }
                  }}
                  maxLength={9}
                  style={s.amount}
                />
                <Text style={s.label}>{need.unit}</Text>
                <TouchableOpacity
                  style={s.step}
                  disabled={quantity >= left}
                  accessibilityLabel="Increase quantity"
                  onPress={() =>
                    setAmount(String(Math.min(left, quantity + 1)))
                  }
                >
                  <Ionicons name="add" size={22} color={c.primaryDark} />
                </TouchableOpacity>
              </View>
              <Text style={s.label}>Proposed drop-off</Text>
              <TouchableOpacity
                style={[s.card, s.row]}
                onPress={() => setPicker(!picker)}
              >
                <Text style={[s.body, { flex: 1 }]}>
                  {day ? dateLabel : "Choose a date (optional)"}
                </Text>
                <Ionicons name="calendar-outline" color={c.primary} size={20} />
              </TouchableOpacity>
              {picker && available && (
                <DateTimePicker
                  mode="date"
                  display={Platform.OS === "ios" ? "inline" : "default"}
                  themeVariant="light"
                  accentColor={c.primary}
                  value={day ?? new Date()}
                  minimumDate={new Date()}
                  maximumDate={
                    need.deadline ? new Date(need.deadline) : undefined
                  }
                  onChange={(event, date) => {
                    setPicker(false);
                    if (event.type === "set" && date) setDay(date);
                  }}
                />
              )}
              {day && (
                <TouchableOpacity
                  onPress={() => {
                    setDay(undefined);
                    setPicker(false);
                  }}
                >
                  <Text style={s.link}>Clear date</Text>
                </TouchableOpacity>
              )}
              <Text style={s.label}>Note for the organisation · optional</Text>
              <TextInput
                style={[
                  s.card,
                  s.body,
                  { minHeight: 80, textAlignVertical: "top" },
                ]}
                placeholder="Add a drop-off note"
                placeholderTextColor={c.textHint}
                multiline
                maxLength={500}
                value={notes}
                onChangeText={setNotes}
              />
              <Text style={s.body}>
                Wait for confirmation before visiting the organisation.
              </Text>
            </>
          )}
          {stage === "review" && (
            <>
              <Text style={s.title}>Ready to send?</Text>
              <Text style={s.body}>Check the details before you submit.</Text>
              <View style={s.card}>
                {summary}
                <View style={s.rule} />
                {[
                  ["Organisation", need.ngo.name],
                  ["Drop-off", dateLabel],
                  ["Address", address],
                  ["Note", notes.trim()],
                ].map(
                  ([label, value]) =>
                    !!value && (
                      <View style={s.row} key={label}>
                        <Text style={s.body}>{label}</Text>
                        <Text
                          style={[s.label, { flex: 1, textAlign: "right" }]}
                        >
                          {value}
                        </Text>
                      </View>
                    ),
                )}
              </View>
              <Text style={s.body}>
                This is a food pledge. Bring the items once the organisation
                confirms.
              </Text>
            </>
          )}
          {stage === "sent" && (
            <>
              <Image
                source={require("../../assets/community.jpg")}
                style={s.hero}
              />
              <Ionicons
                name="checkmark-circle"
                size={54}
                style={{
                  alignSelf: "center",
                  marginTop: -48,
                  backgroundColor: c.background,
                  borderRadius: 28,
                }}
                color={c.primary}
              />
              <Text style={[s.title, { textAlign: "center" }]}>
                Pledge sent!
              </Text>
              <Text style={[s.body, { textAlign: "center" }]}>
                {need.ngo.name} will review your request. Check My activity for
                confirmation.
              </Text>
              <View style={s.card}>
                {summary}
                <Text style={s.body}>{dateLabel} · Pending</Text>
              </View>
            </>
          )}
        </ScrollView>
        <View style={s.footer}>
          {!!error && (
            <Text accessibilityRole="alert" style={{ color: c.error }}>
              {error}
            </Text>
          )}
          {stage === "sent" ? (
            <>
              <Button
                variant="secondary"
                label="Back home"
                onPress={() => router.replace("/(tabs)/home")}
              />
              <Button
                label="View my activity"
                icon="arrow-forward"
                onPress={() =>
                  router.replace({
                    pathname: "/(tabs)/activity",
                    params: { show: "active" },
                  })
                }
              />
            </>
          ) : (
            <>
              {stage === "review" && (
                <Button
                  label="Edit details"
                  variant="secondary"
                  disabled={mutation.isPending}
                  onPress={() => change("form")}
                />
              )}
              <Button
                disabled={!available}
                loading={mutation.isPending}
                loadingLabel="Sending…"
                icon="arrow-forward"
                label={
                  !available
                    ? "No longer accepting pledges"
                    : stage === "details"
                      ? "Pledge " + need.itemName
                      : stage === "form"
                        ? "Review pledge"
                        : "Submit pledge"
                }
                onPress={() =>
                  stage === "details" ? change("form") : advance()
                }
              />
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  back: {
    backgroundColor: c.surface,
    borderRadius: 22,
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderColor: c.border,
    borderWidth: 1,
  },
  content: { padding: 20, gap: 19 },
  hero: { width: "100%", aspectRatio: 1.63, borderRadius: 17 },
  urgent: {
    position: "absolute",
    top: 14,
    left: 14,
    backgroundColor: c.surface,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 18,
    fontWeight: "600",
    color: c.text,
  },
  title: { fontSize: 31, fontWeight: "700", color: c.text, letterSpacing: -1 },
  heading: {
    fontSize: 25,
    fontWeight: "700",
    color: c.text,
    letterSpacing: -0.7,
  },
  body: { fontSize: 15, lineHeight: 22, color: c.textSub },
  label: { fontSize: 15, fontWeight: "600", color: c.text, flexShrink: 1 },
  link: { color: c.primary, fontWeight: "600", fontSize: 16, flexShrink: 1 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    justifyContent: "space-between",
  },
  rule: { height: 1, backgroundColor: c.border },
  thumb: { width: 74, height: 74, borderRadius: 12 },
  card: {
    padding: 15,
    borderRadius: 14,
    borderColor: c.border,
    borderWidth: 1,
    backgroundColor: c.surface,
    gap: 18,
  },
  step: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.primaryLight,
  },
  amount: {
    textAlign: "right",
    fontSize: 24,
    color: c.text,
    fontWeight: "700",
    flex: 1,
    minHeight: 44,
  },
  footer: { paddingHorizontal: 20, paddingVertical: 10, gap: 9 },
});
