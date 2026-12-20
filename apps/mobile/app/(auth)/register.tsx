import { BrandLogo } from "../../components/shared/BrandLogo";
import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, FONT, SPACE, RADII } from "../../lib/utils";
import { authApi } from "../../lib/api";
import { openPrivacyPolicy, openTerms } from "../../lib/legal";
import { signIn } from "../../lib/firebase";
import { calculatePasswordStrength } from "../../lib/passwordStrength";
import { useAuthStore } from "../../store/authStore";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { ErrorBanner } from "../../components/ui/ErrorBanner";
import type { User } from "../../types";

type Role = "DONOR" | "NGO";

export default function RegisterScreen() {
  const router = useRouter();
  const { setUser, setToken } = useAuthStore();
  const [role, setRole] = useState<Role>("DONOR");
  const [step, setStep] = useState<"role" | "details">("role");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async () => {
    setError("");
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError("Please fill in all fields.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (calculatePasswordStrength(password) === "Weak") {
      setError(
        "Please choose a stronger password — try a longer phrase or add numbers and symbols.",
      );
      return;
    }
    try {
      setLoading(true);
      await authApi.register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
      });

      const firebaseUser = await signIn(email.trim().toLowerCase(), password);
      const token = await firebaseUser.getIdToken();
      setToken(token);
      const response = await authApi.getMe();
      const user: User = response.data.data.user;
      setUser(user);
      if (user.role !== "DONOR") {
        router.replace({
          pathname: "/(auth)/wrong-role",
          params: { registered: "1" },
        });
        return;
      }
      router.replace("/(tabs)/home");
    } catch (err: any) {
      const message = err?.response?.data?.message ?? "";
      if (
        message.includes("already exists") ||
        err?.code === "auth/email-already-in-use"
      ) {
        setError("An account with this email already exists. Sign in instead.");
      } else {
        setError("Something went wrong. Please try again.");
      }
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back */}
          {(step === "details" || router.canGoBack()) && (
            <TouchableOpacity
              style={styles.back}
              onPress={() => {
                if (step === "details") {
                  setStep("role");
                  setError("");
                } else router.back();
              }}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Ionicons name="arrow-back" size={22} color={COLORS.text} />
            </TouchableOpacity>
          )}

          {/* Logo mark */}
          <View style={styles.logoWrap}>
            <BrandLogo width={126} />
          </View>

          {/* Heading */}
          <View
            style={[
              styles.headingBlock,
              step === "role" && !router.canGoBack() && { marginTop: 88 },
            ]}
          >
            <Text style={styles.heading}>Join GivHive</Text>
            <Text style={styles.subheading}>
              {step === "role"
                ? "Choose how you are joining GivHive."
                : role === "DONOR"
                  ? "Your name will appear on your pledges."
                  : "Enter your account details to finish signing up."}
            </Text>
          </View>

          {/* Role selector */}
          {step === "role" && (
            <View style={styles.roleSection}>
              <Text style={styles.label}>I am joining as</Text>
              <View style={styles.roleRow}>
                <TouchableOpacity
                  style={[
                    styles.roleCard,
                    role === "DONOR" && styles.roleCardActive,
                  ]}
                  onPress={() => {
                    setRole("DONOR");
                    setStep("details");
                  }}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.roleIcon,
                      role === "DONOR" && styles.roleIconActive,
                    ]}
                  >
                    <Ionicons
                      name="heart-outline"
                      size={20}
                      color={role === "DONOR" ? COLORS.surface : COLORS.primary}
                    />
                  </View>
                  <Text
                    style={[
                      styles.roleLabel,
                      role === "DONOR" && styles.roleLabelActive,
                    ]}
                  >
                    Donor
                  </Text>
                  <Text
                    style={[
                      styles.roleDesc,
                      role === "DONOR" && styles.roleDescActive,
                    ]}
                  >
                    Give food and supplies
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.roleCard,
                    role === "NGO" && styles.roleCardActive,
                  ]}
                  onPress={() => {
                    setRole("NGO");
                    setStep("details");
                  }}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.roleIcon,
                      role === "NGO" && styles.roleIconActive,
                    ]}
                  >
                    <Ionicons
                      name="business-outline"
                      size={20}
                      color={role === "NGO" ? COLORS.surface : COLORS.primary}
                    />
                  </View>
                  <Text
                    style={[
                      styles.roleLabel,
                      role === "NGO" && styles.roleLabelActive,
                    ]}
                  >
                    NGO / Charity
                  </Text>
                  <Text
                    style={[
                      styles.roleDesc,
                      role === "NGO" && styles.roleDescActive,
                    ]}
                  >
                    Receive food pledges
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Form */}
          {step === "details" && (
            <View style={styles.form}>
              {role === "NGO" && (
                <View style={styles.notice}>
                  <Text style={styles.noticeTitle}>
                    NGO or Charity Representative
                  </Text>
                  <Text style={styles.noticeText}>
                    Create your account here, then sign in on givhive.com to
                    submit your organisation details for review and manage food
                    pledges.
                  </Text>
                </View>
              )}
              {/* Name row */}
              <View style={styles.nameRow}>
                <Input
                  label="First name"
                  value={firstName}
                  onChangeText={setFirstName}
                  placeholder="First name"
                  autoCapitalize="words"
                  containerStyle={styles.nameField}
                />
                <Input
                  label="Last name"
                  value={lastName}
                  onChangeText={setLastName}
                  placeholder="Last name"
                  autoCapitalize="words"
                  containerStyle={styles.nameField}
                />
              </View>

              <Input
                label="Email address"
                icon="mail-outline"
                value={email}
                onChangeText={setEmail}
                placeholder="your@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <Input
                label="Password"
                icon="lock-closed-outline"
                secureToggle
                value={password}
                onChangeText={setPassword}
                placeholder="At least 6 characters"
              />

              {password.length > 0 && (
                <Text style={styles.passwordHint}>
                  Password strength: {calculatePasswordStrength(password)}. Try
                  a longer phrase or a mix of cases, numbers and symbols.
                </Text>
              )}

              <Input
                label="Confirm password"
                icon="lock-closed-outline"
                secureToggle
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Repeat your password"
              />

              <ErrorBanner message={error} />

              <Text style={styles.terms}>
                By creating an account, you agree to our{" "}
                <Text
                  style={styles.termsLink}
                  accessibilityRole="link"
                  onPress={openTerms}
                >
                  Terms of Service
                </Text>
                . Our{" "}
                <Text
                  style={styles.termsLink}
                  accessibilityRole="link"
                  onPress={openPrivacyPolicy}
                >
                  Privacy Policy
                </Text>{" "}
                explains how we handle your information.
              </Text>

              <Button
                label="Create account"
                loadingLabel="Creating account..."
                loading={loading}
                onPress={handleRegister}
                icon="arrow-forward"
                style={styles.submitBtn}
              />
            </View>
          )}

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
              <Text style={styles.footerCta}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: SPACE.xl,
    paddingBottom: SPACE["3xl"],
  },
  back: {
    marginTop: SPACE.lg,
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  logoWrap: {
    position: "absolute",
    top: 19,
    alignSelf: "center",
  },
  headingBlock: {
    marginTop: SPACE["3xl"],
    gap: SPACE.sm,
    marginBottom: SPACE["2xl"],
  },
  heading: {
    fontSize: FONT["4xl"],
    letterSpacing: -1.2,
    fontWeight: "800",
    color: COLORS.text,
  },
  subheading: {
    fontSize: FONT.base,
    color: COLORS.textSub,
    lineHeight: 22,
  },
  roleSection: {
    gap: SPACE.md,
    marginBottom: SPACE["2xl"],
  },
  roleRow: {
    flexDirection: "row",
    gap: SPACE.md,
  },
  roleCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: SPACE.md,
    gap: SPACE.sm,
    alignItems: "flex-start",
  },
  roleCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  roleIcon: {
    width: 38,
    height: 38,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  roleIconActive: {
    backgroundColor: COLORS.primary,
  },
  roleLabel: {
    fontSize: FONT.md,
    fontWeight: "700",
    color: COLORS.text,
  },
  roleLabelActive: {
    color: COLORS.primary,
  },
  roleDesc: {
    fontSize: FONT.xs,
    color: COLORS.textSub,
  },
  roleDescActive: {
    color: COLORS.primary,
  },
  form: {
    gap: SPACE.xl,
    marginBottom: SPACE["2xl"],
  },
  nameRow: {
    flexDirection: "row",
    gap: SPACE.md,
  },
  nameField: {
    flex: 1,
  },
  fieldGroup: {
    gap: SPACE.sm,
  },
  label: {
    fontSize: FONT.sm,
    fontWeight: "600",
    color: COLORS.text,
  },
  submitBtn: {
    marginTop: SPACE.sm,
  },
  terms: {
    fontSize: FONT.xs,
    color: COLORS.textSub,
    textAlign: "center",
    lineHeight: 18,
  },
  termsLink: {
    color: COLORS.primary,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
  },
  footerText: {
    fontSize: FONT.md,
    color: COLORS.textSub,
  },
  footerCta: {
    fontSize: FONT.md,
    color: COLORS.primary,
    fontWeight: "700",
  },
  notice: {
    backgroundColor: COLORS.primaryLight,
    padding: SPACE.md,
    borderRadius: RADII.md,
    gap: SPACE.sm,
  },
  noticeTitle: { color: COLORS.primary, fontSize: FONT.sm, fontWeight: "700" },
  noticeText: { color: COLORS.textSub, fontSize: FONT.sm, lineHeight: 20 },
  passwordHint: { color: COLORS.textSub, fontSize: FONT.xs, lineHeight: 18 },
});
