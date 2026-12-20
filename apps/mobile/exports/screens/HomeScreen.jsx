import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Image, useColorScheme } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

// Design values must be initialized before the styles at the bottom.
const COLORS = {
    // Primary — forest green
    primary: "#2A6041",
    primaryDark: "#1A4A30",
    primaryLight: "#E8F4EE",
    // Accent — warm orange (urgency, highlights)
    accent: "#E8793A",
    accentLight: "#FEF0E8",
    // Surfaces
    background: "#FAFAF7",
    surface: "#FFFFFF",
    surfaceAlt: "#F4F4F0",
    // Typography
    text: "#1C1C1C",
    textSub: "#6B7280",
    textHint: "#9CA3AF",
    // Borders
    border: "#E8E8E4",
    borderStrong: "#D0D0CC",
    // Semantic
    success: "#16A34A",
    successLight: "#DCFCE7",
    warning: "#D97706",
    warningLight: "#FEF3C7",
    error: "#DC2626",
    errorLight: "#FEF2F2",
    errorBorder: "#FECACA",
    // ── Backward-compat aliases (all existing COLORS.x references still work) ──
    orange: "#E8793A",
    orangeDk: "#C9622A",
    orangeLt: "#FEF0E8",
    greenDk: "#1A4A30",
    green: "#2A6041",
    greenLt: "#E8F4EE", // was '#6B8B6B' — now a proper light tint
    white: "#FFFFFF",
    black: "#1C1C1C",
    gray: "#6B7280",
    grayMd: "#E8E8E4",
    grayLt: "#F4F4F0",
    red: "#DC2626",
    amber: "#D97706",
    blue: "#3B4DBF",
};

const FONT = {
    xs: 11,
    sm: 12,
    md: 14,
    base: 15,
    lg: 17,
    xl: 20,
    "2xl": 24,
    "3xl": 28,
    "4xl": 34,
};

const SPACE = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    "2xl": 24,
    "3xl": 32,
};

const RADII = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    "2xl": 28,
    full: 9999,
};

const SHADOW = {
    card: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.07,
        shadowRadius: 9,
        elevation: 3,
    },
};

// APP, LAYOUT, AND SUPPORTING COMPONENTS
export default function App() {
    return <SafeAreaProvider><View style={{ flex: 1, backgroundColor: COLORS.background }}><HomeScreen /><StaticTabBar /></View></SafeAreaProvider>;
}

function HomeScreen() {
    const user = { firstName: 'Emmanuel' };
    const router = { push: () => { } }; // Static recording: buttons do not navigate.
    const ngos = DEMO_NGOS;
    const urgentNeeds = DEMO_NEEDS;
    const updates = DEMO_UPDATES;
    const totalNGOs = ngos.length;
    const totalNeeds = urgentNeeds.length;
    const ngosLoading = false;
    const needsLoading = false;
    const updatesLoading = false;
    return (<SafeAreaView style={styles.container}>
      {/* Add your GivHive logo here during the recording. */}
      <ScrollView showsVerticalScrollIndicator={false} scrollEventThrottle={16}>
        {/* ── Header ── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.firstName} 👋</Text>
            <Text style={styles.headerSub}>
              Make a difference in Winnipeg today
            </Text>
          </View>
          <TouchableOpacity style={styles.notifBtn} onPress={() => router.push("/notifications")}>
            <Ionicons name="notifications-outline" size={22} color={COLORS.text}/>
          </TouchableOpacity>
        </View>

        {/* ── Impact card ── */}
        <View style={styles.impactCard}>
          <View style={styles.impactCircleTop}/>
          <View style={styles.impactCircleBottom}/>
          <View>
            <Text style={styles.impactLabel}>Active in Winnipeg</Text>
            <Text style={styles.impactNumber}>
              {totalNGOs > 0 ? totalNGOs : "—"}
            </Text>
            <Text style={styles.impactUnit}>reviewed organisations</Text>
          </View>
          <View style={styles.impactDivider}/>
          <View>
            <Text style={styles.impactLabel}>Open right now</Text>
            <Text style={styles.impactNumber}>
              {totalNeeds > 0 ? totalNeeds : "—"}
            </Text>
            <Text style={styles.impactUnit}>food requests</Text>
          </View>
          <View style={styles.impactCta}>
            <Ionicons name="leaf" size={14} color={COLORS.primaryLight}/>
            <Text style={styles.impactCtaText}>GivHive</Text>
          </View>
        </View>

        {/* ── Quick actions ── */}
        <View style={styles.quickActions}>
          {CASH_DONATIONS_ENABLED && (<QuickAction icon="heart-outline" label="Donate" sub="Cash gift" iconBg={COLORS.accentLight} iconColor={COLORS.accent} onPress={() => router.push("/(tabs)/discover")}/>)}
          <QuickAction icon="cube-outline" label="Pledge Food" sub="Food items" iconBg={COLORS.primaryLight} iconColor={COLORS.primary} onPress={() => router.push("/(tabs)/discover")}/>
          <QuickAction icon="receipt-outline" label="My Activity" sub="History" iconBg="#EEF2FF" iconColor={COLORS.blue} onPress={() => router.push("/(tabs)/activity")}/>
          <QuickAction icon="business-outline" label="NGOs" sub="Browse all" iconBg={COLORS.warningLight} iconColor={COLORS.warning} onPress={() => router.push("/(tabs)/discover")}/>
        </View>

        {/* ── Urgent needs ── */}
        {(urgentNeeds.length > 0 || needsLoading) && (<View style={styles.section}>
            <SectionHeader title="Urgent needs" onSeeAll={() => router.push("/discover?tab=needs")}/>
            {needsLoading ? (<ActivityIndicator color={COLORS.primary} style={styles.loader}/>) : (urgentNeeds.map((need) => (<FoodNeedCard key={need.id} need={need} variant="urgent" onPress={() => router.push(`/food-need/${need.id}`)}/>)))}
          </View>)}

        {/* ── Featured NGOs ── */}
        <View style={styles.section}>
          <SectionHeader title="Featured NGOs" onSeeAll={() => router.push("/(tabs)/discover")}/>
          {ngosLoading ? (<ActivityIndicator color={COLORS.primary} style={styles.loader}/>) : (<ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.ngoRow}>
              {ngos.map((ngo) => (<TouchableOpacity key={ngo.id} style={styles.ngoCard} onPress={() => router.push(`/ngo/${ngo.slug}`)} activeOpacity={0.75}>
                  <NGOAvatar name={ngo.name} logoUrl={ngo.logoUrl}/>
                  <Text style={styles.ngoName} numberOfLines={2}>
                    {ngo.name}
                  </Text>
                  <Text style={styles.ngoCategory}>
                    {formatCategory(ngo.category)}
                  </Text>
                </TouchableOpacity>))}
            </ScrollView>)}
        </View>

        {/* ── Latest updates ── */}
        <View style={styles.section}>
          <SectionHeader title="Latest updates"/>
          {updatesLoading ? (<ActivityIndicator color={COLORS.primary} style={styles.loader}/>) : updates.length === 0 ? (<Text style={styles.emptyText}>No updates yet</Text>) : (updates.map((update) => (<TouchableOpacity key={update.id} style={styles.updateCard} onPress={() => router.push(`/update/${update.id}`)} activeOpacity={0.75}>
                <View style={styles.updateHeader}>
                  <NGOAvatar name={update.ngo.name} logoUrl={update.ngo.logoUrl} size={36}/>
                  <View style={styles.updateMeta}>
                    <Text style={styles.updateNgo}>{update.ngo.name}</Text>
                    <Text style={styles.updateTime}>
                      {formatRelativeTime(update.publishedAt ?? update.createdAt)}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={COLORS.textHint}/>
                </View>
                <Text style={styles.updateTitle}>{update.title}</Text>
                {update.summary && (<Text style={styles.updateSummary}>
                    {truncate(update.summary, 110)}
                  </Text>)}
              </TouchableOpacity>)))}
        </View>

        <View style={styles.bottomPad}/>
      </ScrollView>
    </SafeAreaView>);
}

function QuickAction({ icon, label, sub, iconBg, iconColor, onPress, }) {
    return (<TouchableOpacity style={styles.quickAction} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.quickActionIconWrap, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={22} color={iconColor}/>
      </View>
      <View>
        <Text style={styles.quickActionLabel}>{label}</Text>
        <Text style={styles.quickActionSub}>{sub}</Text>
      </View>
    </TouchableOpacity>);
}

function StaticTabBar() {
    const insets = useSafeAreaInsets();
    const scheme = useColorScheme();
    const theme = scheme === 'dark' ? GLASS.dark : GLASS.light;
    const tabs = [['home', 'Home'], ['search-outline', 'Search'], ['receipt-outline', 'Activity'], ['person-outline', 'Account']];
    return <View pointerEvents="box-none" style={[tabStyles.wrap, { bottom: insets.bottom + SPACE.md }]}>
    <View style={tabStyles.shadowWrap}><View style={[tabStyles.tabBar, { borderColor: theme.border }]}>
      <BlurView intensity={scheme === 'dark' ? 45 : 65} tint={theme.tint} style={StyleSheet.absoluteFill}/>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.overlay }]}/>
      {tabs.map(([icon, label], index) => <TouchableOpacity key={label} accessibilityRole="button" accessibilityState={{ selected: index === 0 }} accessibilityLabel={label} activeOpacity={0.75} style={tabStyles.tabItem}>
        <View style={tabStyles.iconWrap}>
          {index === 0 && <View style={[tabStyles.bubble, { backgroundColor: theme.bubble, shadowColor: theme.shadow }]}/>}
          <Ionicons name={icon} size={22} color={index === 0 ? theme.active : theme.inactive}/>
        </View>
        <Text style={[tabStyles.tabLabel, { color: index === 0 ? theme.active : theme.inactive }]} numberOfLines={1}>{label}</Text>
      </TouchableOpacity>)}
    </View></View>
  </View>;
}

function SectionHeader({ title, onSeeAll }) {
    return (<View style={componentStyles0.header}>
      <View style={componentStyles0.bar}/>
      <Text style={componentStyles0.title}>{title}</Text>
      {onSeeAll && (<TouchableOpacity onPress={onSeeAll}>
          <Text style={componentStyles0.seeAll}>See all</Text>
        </TouchableOpacity>)}
    </View>);
}

function NGOAvatar({ name, size = 48, logoUrl }) {
    if (logoUrl) {
        return (<Image source={{ uri: logoUrl }} resizeMode="cover" style={{ width: size, height: size, borderRadius: size / 2 }}/>);
    }
    const { bg, color } = paletteFor(name);
    return (<View style={[
            componentStyles1.avatar,
            {
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: bg,
            },
        ]}>
      <Text style={[componentStyles1.text, { fontSize: size * 0.35, color }]}>
        {name.charAt(0).toUpperCase()}
      </Text>
    </View>);
}

function Badge({ label, bg = COLORS.accentLight, color = COLORS.accent, style, textStyle, }) {
    return (<View style={[componentStyles2.badge, { backgroundColor: bg }, style]}>
      <Text style={[componentStyles2.text, { color }, textStyle]}>{label}</Text>
    </View>);
}

function ProgressBar({ percent, height = 5, trackColor = COLORS.surfaceAlt, fillColor = COLORS.primary, style, }) {
    const clamped = Math.max(0, Math.min(100, percent));
    return (<View style={[
            componentStyles3.track,
            { height, borderRadius: RADII.full, backgroundColor: trackColor },
            style,
        ]}>
      <View style={[
            componentStyles3.fill,
            { width: `${clamped}%`, borderRadius: RADII.full, backgroundColor: fillColor },
        ]}/>
    </View>);
}

function FoodNeedCard({ need, onPress, variant = "compact" }) {
    const pct = getProgress(need.quantityFulfilled, need.quantityRequired);
    if (variant === "urgent") {
        return (<TouchableOpacity style={componentStyles4.urgentCard} onPress={onPress} activeOpacity={0.75}>
        <Badge label="URGENT"/>
        <Text style={componentStyles4.urgentTitle}>{need.title}</Text>
        <Text style={componentStyles4.urgentNgo}>
          {need.ngo.name} · {need.ngo.city}
        </Text>
        <View style={componentStyles4.progressRow}>
          <ProgressBar percent={pct} style={componentStyles4.progressBarFlex}/>
          <Text style={componentStyles4.progressText}>
            {need.quantityFulfilled}/{need.quantityRequired} {need.unit}
          </Text>
        </View>
        <View style={componentStyles4.urgentArrow}>
          <Ionicons name="arrow-forward" size={14} color={COLORS.surface}/>
        </View>
      </TouchableOpacity>);
    }
    if (variant === "minimal") {
        return (<TouchableOpacity style={componentStyles4.minimalCard} onPress={onPress} activeOpacity={0.8}>
        <View style={componentStyles4.minimalHeader}>
          <Text style={componentStyles4.minimalTitle} numberOfLines={1}>
            {need.title}
          </Text>
          {need.isUrgent && (<Badge label="URGENT" style={componentStyles4.smallBadge} textStyle={componentStyles4.smallBadgeText}/>)}
        </View>
        <Text style={componentStyles4.minimalSubtitle}>
          {need.itemName} · {need.quantityFulfilled}/{need.quantityRequired}{" "}
          {need.unit}
        </Text>
        <ProgressBar percent={pct}/>
      </TouchableOpacity>);
    }
    // compact
    return (<TouchableOpacity style={[componentStyles4.compactCard, need.isUrgent && componentStyles4.compactCardUrgent]} onPress={onPress} activeOpacity={0.75}>
      <View style={componentStyles4.compactIcon}>
        <Ionicons name="cube-outline" size={20} color={COLORS.primary}/>
      </View>
      <View style={componentStyles4.compactContent}>
        <View style={componentStyles4.compactTitleRow}>
          <Text style={componentStyles4.compactTitle} numberOfLines={1}>
            {need.title}
          </Text>
          {need.isUrgent && (<Badge label="URGENT" style={componentStyles4.smallBadge} textStyle={componentStyles4.smallBadgeText}/>)}
        </View>
        <Text style={componentStyles4.compactNgo}>{need.ngo.name}</Text>
        <View style={componentStyles4.progressRow}>
          <ProgressBar percent={pct} height={4} style={componentStyles4.progressBarFlex}/>
          <Text style={componentStyles4.progressTextSm}>{pct}%</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={COLORS.textHint}/>
    </TouchableOpacity>);
}

function paletteFor(name) {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = (hash * 31 + name.charCodeAt(i)) | 0;
    }
    return PALETTE[Math.abs(hash) % PALETTE.length];
}

function truncate(text, length) { return text.length > length ? text.slice(0, length) + '...' : text; }

function formatCategory(value) { return value.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase()); }

function getProgress(done, total) { return total ? Math.min(Math.round(done / total * 100), 100) : 0; }

function formatRelativeTime(value) { return value; }

const CASH_DONATIONS_ENABLED = false;

const DEMO_NGOS = [
    { id: '1', name: 'Community Food Hub', slug: 'community-food-hub', category: 'FOOD_SECURITY' },
    { id: '2', name: 'Neighbourhood Care', slug: 'neighbourhood-care', category: 'COMMUNITY_SUPPORT' },
    { id: '3', name: 'Harvest Helpers', slug: 'harvest-helpers', category: 'FOOD_SECURITY' },
];

const DEMO_NEEDS = [
    { id: '1', title: 'Help stock our community pantry', quantityFulfilled: 65, quantityRequired: 100, unit: 'items', ngo: { name: 'Community Food Hub', city: 'Winnipeg' } },
    { id: '2', title: 'Fresh food for local families', quantityFulfilled: 24, quantityRequired: 60, unit: 'boxes', ngo: { name: 'Neighbourhood Care', city: 'Winnipeg' } },
];

const DEMO_UPDATES = [
    { id: '1', ngo: DEMO_NGOS[0], title: 'Thank you for helping our neighbours', summary: 'Your food pledges help keep our community pantry stocked for local families.', publishedAt: '2h ago' },
    { id: '2', ngo: DEMO_NGOS[1], title: 'Our next food collection is coming up', summary: 'We are preparing another collection of pantry essentials for families in Winnipeg.', publishedAt: '1d ago' },
];

const PALETTE = [
    { bg: COLORS.primaryLight, color: COLORS.primary },
    { bg: "#EEF2FF", color: COLORS.blue },
    { bg: COLORS.warningLight, color: COLORS.warning },
    { bg: COLORS.accentLight, color: COLORS.accent },
];

const GLASS = {
    light: {
        tint: "light",
        overlay: "rgba(255,255,255,0.55)",
        border: "rgba(255,255,255,0.8)",
        inactive: COLORS.textSub,
        active: COLORS.primary,
        bubble: "rgba(20,20,20,0.07)",
        shadow: "#000",
    },
    dark: {
        tint: "dark",
        overlay: "rgba(18,18,20,0.45)",
        border: "rgba(255,255,255,0.1)",
        inactive: "rgba(255,255,255,0.6)",
        active: "#4CB980",
        bubble: "rgba(255,255,255,0.16)",
        shadow: "#000",
    },
};

const componentStyles0 = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: SPACE.sm,
        paddingHorizontal: SPACE.xl,
        marginBottom: SPACE.md,
    },
    bar: {
        width: 3,
        height: 14,
        borderRadius: 2,
        backgroundColor: COLORS.primary,
    },
    title: {
        flex: 1,
        fontSize: FONT.base,
        fontWeight: "700",
        color: COLORS.text,
    },
    seeAll: {
        fontSize: FONT.sm,
        color: COLORS.primary,
        fontWeight: "600",
    },
});

const componentStyles1 = StyleSheet.create({
    avatar: {
        alignItems: "center",
        justifyContent: "center",
    },
    text: {
        fontWeight: "800",
    },
});

const componentStyles2 = StyleSheet.create({
    badge: {
        alignSelf: "flex-start",
        paddingHorizontal: SPACE.sm,
        paddingVertical: 3,
        borderRadius: RADII.sm,
    },
    text: {
        fontSize: FONT.xs,
        fontWeight: "700",
        letterSpacing: 0.5,
    },
});

const componentStyles3 = StyleSheet.create({
    track: {
        overflow: "hidden",
    },
    fill: {
        height: "100%",
    },
});

const componentStyles4 = StyleSheet.create({
    progressRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: SPACE.sm,
    },
    progressBarFlex: {
        flex: 1,
    },
    smallBadge: {
        paddingHorizontal: SPACE.sm,
        paddingVertical: 2,
        marginBottom: 0,
    },
    smallBadgeText: {
        fontSize: FONT.xs,
    },
    // ── urgent variant ──
    urgentCard: {
        marginHorizontal: SPACE.xl,
        marginBottom: SPACE.sm,
        backgroundColor: COLORS.surface,
        borderRadius: RADII.lg,
        padding: SPACE.lg,
        borderLeftWidth: 3,
        borderLeftColor: COLORS.accent,
        position: "relative",
        gap: SPACE.xs,
        ...SHADOW.card,
    },
    urgentTitle: {
        fontSize: FONT.base,
        fontWeight: "600",
        color: COLORS.text,
        marginTop: SPACE.sm,
        paddingRight: SPACE["2xl"],
    },
    urgentNgo: {
        fontSize: FONT.sm,
        color: COLORS.textSub,
        marginBottom: SPACE.xs,
    },
    progressText: {
        fontSize: FONT.xs,
        color: COLORS.textSub,
    },
    urgentArrow: {
        position: "absolute",
        top: SPACE.lg,
        right: SPACE.lg,
        width: 28,
        height: 28,
        borderRadius: RADII.full,
        backgroundColor: COLORS.primary,
        alignItems: "center",
        justifyContent: "center",
    },
    // ── compact variant ──
    compactCard: {
        backgroundColor: COLORS.surface,
        borderRadius: RADII.lg,
        padding: SPACE.md,
        flexDirection: "row",
        alignItems: "center",
        gap: SPACE.md,
        ...SHADOW.card,
    },
    compactCardUrgent: {
        borderLeftWidth: 3,
        borderLeftColor: COLORS.accent,
    },
    compactIcon: {
        width: 48,
        height: 48,
        borderRadius: RADII.full,
        backgroundColor: COLORS.primaryLight,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },
    compactContent: {
        flex: 1,
        gap: 4,
    },
    compactTitleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: SPACE.sm,
        flexWrap: "wrap",
    },
    compactTitle: {
        fontSize: FONT.md,
        fontWeight: "700",
        color: COLORS.text,
    },
    compactNgo: {
        fontSize: FONT.sm,
        color: COLORS.primary,
        fontWeight: "500",
    },
    progressTextSm: {
        fontSize: FONT.xs,
        color: COLORS.textSub,
        width: 32,
    },
    // ── minimal variant ──
    minimalCard: {
        backgroundColor: COLORS.background,
        borderRadius: RADII.md,
        padding: SPACE.md,
        marginBottom: SPACE.sm,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: SPACE.xs,
    },
    minimalHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: SPACE.sm,
    },
    minimalTitle: {
        fontSize: FONT.sm,
        fontWeight: "600",
        color: COLORS.text,
        flex: 1,
    },
    minimalSubtitle: {
        fontSize: FONT.xs,
        color: COLORS.textSub,
        marginBottom: SPACE.xs,
    },
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    // Header
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: SPACE.xl,
        paddingTop: SPACE.xl,
        paddingBottom: SPACE.lg,
    },
    greeting: {
        fontSize: FONT.xl,
        fontWeight: "800",
        color: COLORS.text,
    },
    headerSub: {
        fontSize: FONT.sm,
        color: COLORS.textSub,
        marginTop: 2,
    },
    notifBtn: {
        width: 40,
        height: 40,
        borderRadius: RADII.full,
        backgroundColor: COLORS.surface,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    // Impact card
    impactCard: {
        marginHorizontal: SPACE.xl,
        backgroundColor: COLORS.primaryDark,
        borderRadius: RADII.xl,
        padding: SPACE.xl,
        flexDirection: "row",
        alignItems: "center",
        gap: SPACE.xl,
        marginBottom: SPACE.xl,
        position: "relative",
        overflow: "hidden",
        shadowColor: COLORS.primaryDark,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    impactCircleTop: {
        position: "absolute",
        right: -26,
        top: -30,
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: "rgba(255,255,255,0.06)",
    },
    impactCircleBottom: {
        position: "absolute",
        left: -16,
        bottom: -36,
        width: 84,
        height: 84,
        borderRadius: 42,
        backgroundColor: "rgba(255,255,255,0.05)",
    },
    impactLabel: {
        fontSize: FONT.xs,
        color: "rgba(255,255,255,0.6)",
        fontWeight: "500",
        marginBottom: 2,
    },
    impactNumber: {
        fontSize: FONT["3xl"],
        fontWeight: "900",
        color: COLORS.surface,
        lineHeight: 32,
    },
    impactUnit: {
        fontSize: FONT.xs,
        color: "rgba(255,255,255,0.6)",
        marginTop: 2,
    },
    impactDivider: {
        width: 1,
        height: 48,
        backgroundColor: "rgba(255,255,255,0.2)",
    },
    impactCta: {
        position: "absolute",
        bottom: SPACE.md,
        right: SPACE.lg,
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        opacity: 0.4,
    },
    impactCtaText: {
        fontSize: FONT.xs,
        color: COLORS.surface,
        fontWeight: "600",
    },
    // Quick actions
    quickActions: {
        flexDirection: "row",
        flexWrap: "wrap",
        paddingHorizontal: SPACE.xl,
        gap: SPACE.md,
        marginBottom: SPACE.xl,
    },
    quickAction: {
        width: "47%",
        backgroundColor: COLORS.surface,
        borderRadius: RADII.lg,
        padding: SPACE.lg,
        flexDirection: "row",
        alignItems: "center",
        gap: SPACE.md,
        ...SHADOW.card,
    },
    quickActionIconWrap: {
        width: 40,
        height: 40,
        borderRadius: RADII.md,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
    },
    quickActionLabel: {
        fontSize: FONT.md,
        fontWeight: "700",
        color: COLORS.text,
    },
    quickActionSub: {
        fontSize: FONT.xs,
        color: COLORS.textSub,
        marginTop: 1,
    },
    // Sections
    section: {
        marginBottom: SPACE.xl,
    },
    loader: {
        marginTop: SPACE.xl,
    },
    emptyText: {
        paddingHorizontal: SPACE.xl,
        color: COLORS.textSub,
        fontSize: FONT.sm,
    },
    // NGO cards
    ngoRow: {
        paddingHorizontal: SPACE.xl,
        gap: SPACE.md,
    },
    ngoCard: {
        width: 130,
        backgroundColor: COLORS.surface,
        borderRadius: RADII.lg,
        padding: SPACE.md,
        ...SHADOW.card,
        alignItems: "center",
        gap: SPACE.sm,
    },
    ngoName: {
        fontSize: FONT.sm,
        fontWeight: "600",
        color: COLORS.text,
        textAlign: "center",
    },
    ngoCategory: {
        fontSize: FONT.xs,
        color: COLORS.primary,
        fontWeight: "500",
        textAlign: "center",
    },
    // Update cards
    updateCard: {
        marginHorizontal: SPACE.xl,
        marginBottom: SPACE.sm,
        backgroundColor: COLORS.surface,
        borderRadius: RADII.lg,
        padding: SPACE.lg,
        ...SHADOW.card,
        gap: SPACE.sm,
    },
    updateHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: SPACE.md,
    },
    updateMeta: {
        flex: 1,
    },
    updateNgo: {
        fontSize: FONT.sm,
        fontWeight: "700",
        color: COLORS.text,
    },
    updateTime: {
        fontSize: FONT.xs,
        color: COLORS.textSub,
        marginTop: 1,
    },
    updateTitle: {
        fontSize: FONT.md,
        fontWeight: "600",
        color: COLORS.text,
    },
    updateSummary: {
        fontSize: FONT.sm,
        color: COLORS.textSub,
        lineHeight: 19,
    },
    bottomPad: {
        // Clears the floating tab bar (height + its bottom offset + safe area)
        height: 120,
    },
});

const tabStyles = StyleSheet.create({
    // Outer wrap just positions the pill; box-none so touches pass through
    // the empty margin on either side of it.
    wrap: {
        position: "absolute",
        left: 0,
        right: 0,
        // No alignItems override — default "stretch" lets tabBar's
        // marginHorizontal below carve out equal side gaps reliably.
    },
    // Carries the shadow + the shrink/scale animation. Must NOT clip
    // (overflow hidden) or Android's elevation shadow disappears.
    shadowWrap: {
        marginHorizontal: SPACE.xl,
        borderRadius: RADII.full,
        // Floating shadow (iOS)
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
        // Floating shadow (Android)
        elevation: 14,
    },
    // Clips the blur + overlay to the pill shape.
    tabBar: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: RADII.full,
        borderWidth: StyleSheet.hairlineWidth,
        paddingVertical: SPACE.sm,
        paddingHorizontal: SPACE.xs,
        overflow: "hidden",
    },
    tabItem: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 3,
        paddingVertical: SPACE.xs,
    },
    iconWrap: {
        width: 40,
        height: 34,
        alignItems: "center",
        justifyContent: "center",
    },
    bubble: {
        position: "absolute",
        width: 40,
        height: 34,
        borderRadius: RADII.full,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 3,
    },
    tabLabel: {
        fontSize: FONT.xs,
        fontWeight: "500",
    },
});
