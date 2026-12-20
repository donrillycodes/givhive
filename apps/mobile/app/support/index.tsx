import { Button } from "../../components/ui/Button";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import {
  SUPPORT_EMAIL,
  openSupportEmail,
  openSupportPage,
} from "../../lib/legal";
import { COLORS, FONT } from "../../lib/utils";

export default function SupportScreen() {
  const router = useRouter();
  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Help & Support",
          headerTintColor: COLORS.primary,
          headerStyle: { backgroundColor: COLORS.background },
          headerShadowVisible: false,
          headerTitleStyle: {
            fontSize: FONT.base,
            fontWeight: "700",
            color: COLORS.text,
          },
        }}
      />
      <SafeAreaView
        style={styles.container}
        edges={["bottom", "left", "right"]}
      >
        <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
          <Text style={{ fontSize: 28, color: COLORS.text, fontWeight: "700" }}>
            Before you drop off
          </Text>
          {[
            [
              "How do I know when to visit?",
              "Check My activity for a confirmed pledge. If it’s pending, wait for the organisation to respond.",
            ],
            [
              "What should I bring?",
              "Check the requested item, quantity and packaging instructions before leaving.",
            ],
            [
              "Where do I go?",
              "Open your confirmed pledge for the drop-off address and instructions. Contact the organisation if the address is missing.",
            ],
            [
              "How do I report a concern?",
              "Open the request, update or organisation and select Report. Details go to the review team.",
            ],
          ].map(([question, answer]) => (
            <View key={question} style={{ gap: 6 }}>
              <Text
                style={{ fontSize: 16, fontWeight: "600", color: COLORS.text }}
              >
                {question}
              </Text>
              <Text
                style={{ fontSize: 15, lineHeight: 21, color: COLORS.textSub }}
              >
                {answer}
              </Text>
            </View>
          ))}
          <Button
            label="Check my activity"
            onPress={() => router.navigate("/(tabs)/activity")}
            icon="arrow-forward"
          />
          <Text style={styles.sub}>
            For account help, pledge questions, or privacy requests, email
            GivHive.
          </Text>
          <TouchableOpacity
            onPress={openSupportEmail}
            accessibilityRole="link"
            accessibilityLabel={`Email ${SUPPORT_EMAIL}`}
            style={styles.emailLink}
          >
            <Text style={styles.emailText}>{SUPPORT_EMAIL}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={openSupportPage}
            accessibilityRole="link"
            style={styles.emailLink}
          >
            <Text style={styles.emailText}>Read help and FAQs</Text>
          </TouchableOpacity>
          <Text style={styles.sub}>
            Include a brief description of the issue. Please do not send your
            password or payment details.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  emailLink: { paddingVertical: 12, paddingHorizontal: 16 },
  emailText: { fontSize: 16, color: COLORS.primary, fontWeight: "600" },
  sub: { fontSize: 13, color: COLORS.gray, textAlign: "center" },
});
