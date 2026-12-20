import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { BrandLogo } from "../../components/shared/BrandLogo";
import { Button } from "../../components/ui/Button";
import { COLORS as c } from "../../lib/utils";
export default function WelcomeScreen() {
  const router = useRouter();
  const start = () => router.push("/(auth)/register");
  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={s.page}>
        <View style={s.row}>
          <BrandLogo width={142} />
          <TouchableOpacity hitSlop={12} onPress={start}>
            <Text style={s.skip}>Skip</Text>
          </TouchableOpacity>
        </View>
        <Image
          style={s.image}
          source={require("../../assets/welcome.jpg")}
          accessibilityLabel="A volunteer handing over a box of fresh food"
        />
        <Text style={s.title}>Turn extra food into{"\n"}real help.</Text>
        <Text style={s.copy}>
          Find reviewed organisations in Winnipeg and see what they need today.
        </Text>
        <View style={s.actions}>
          <Button label="Get started" onPress={start} icon="arrow-forward" />
          <Button
            variant="secondary"
            label="Sign in"
            onPress={() => router.push("/(auth)/login")}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.background },
  page: { padding: 20, gap: 20, flexGrow: 1 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  skip: { fontSize: 15, fontWeight: "600", color: c.primary },
  image: { width: "100%", aspectRatio: 1.12, maxHeight: 420, borderRadius: 20 },
  title: {
    fontSize: 33,
    letterSpacing: -1.2,
    fontWeight: "700",
    color: c.text,
    textAlign: "center",
  },
  copy: {
    fontSize: 16,
    color: c.textSub,
    lineHeight: 23,
    textAlign: "center",
    paddingHorizontal: 12,
  },
  actions: { gap: 12, marginTop: "auto", paddingTop: 14 },
});
