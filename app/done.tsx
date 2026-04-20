import React from 'react';
import { FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppStore } from '../store/useAppStore';
import { COLOR, FONT, SIZE, SPACE, RADIUS } from '../constants/theme';

export default function DoneScreen() {
  const router = useRouter();
  const { createdIssues, reset } = useAppStore();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <LinearGradient
        colors={['rgba(76,183,130,0.10)', 'rgba(76,183,130,0)']}
        style={styles.ambient}
        pointerEvents="none"
      />

      <View style={styles.header}>
        <Text style={styles.crumb}>VoiceTask</Text>
        <Text style={styles.crumbSep}>/</Text>
        <Text style={styles.crumbActive}>Done</Text>
      </View>

      <View style={styles.hero}>
        <View style={styles.checkWrap}>
          <View style={styles.checkBg} />
          <Text style={styles.check}>✓</Text>
        </View>
        <View style={styles.heroText}>
          <Text style={styles.eyebrow}>SHIPPED</Text>
          <Text style={styles.title}>
            {createdIssues.length} {createdIssues.length === 1 ? 'issue' : 'issues'} created
          </Text>
          <Text style={styles.subtitle}>Tap any row to open in Linear.</Text>
        </View>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.listHeaderLabel}>ISSUES</Text>
        <View style={styles.listHeaderDivider} />
      </View>

      <FlatList
        data={createdIssues}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => Linking.openURL(item.url)}
          >
            <View style={styles.stateIcon}>
              <View style={styles.stateCircle} />
            </View>
            <Text style={styles.identifier}>{item.identifier}</Text>
            <Text style={styles.issueTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.arrow}>↗</Text>
          </Pressable>
        )}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
      />

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.primaryPressed]}
          onPress={() => {
            reset();
            router.replace('/');
          }}
        >
          <Text style={styles.primaryText}>Record more</Text>
          <View style={styles.kbd}>
            <Text style={styles.kbdText}>R</Text>
          </View>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLOR.bg },
  ambient: { position: 'absolute', top: 0, left: 0, right: 0, height: 340 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.md,
  },
  crumb: { color: COLOR.textTertiary, fontSize: SIZE.sm, fontFamily: FONT.body },
  crumbSep: { color: COLOR.textTertiary, fontSize: SIZE.sm, fontFamily: FONT.body },
  crumbActive: {
    color: COLOR.text,
    fontSize: SIZE.sm,
    fontFamily: FONT.bodyMedium,
    letterSpacing: -0.1,
  },
  hero: {
    alignItems: 'center',
    paddingTop: SPACE.xl,
    paddingBottom: SPACE.xxl,
    paddingHorizontal: SPACE.xl,
    gap: SPACE.lg,
  },
  checkWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBg: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 28,
    backgroundColor: 'rgba(76,183,130,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(76,183,130,0.35)',
  },
  check: { color: COLOR.green, fontSize: 26, fontFamily: FONT.bodySemibold, marginTop: -2 },
  heroText: { alignItems: 'center', gap: 6 },
  eyebrow: {
    color: COLOR.green,
    fontSize: SIZE.xs,
    fontFamily: FONT.monoMedium,
    letterSpacing: 2,
  },
  title: {
    color: COLOR.text,
    fontSize: SIZE.xxl,
    fontFamily: FONT.displayBold,
    letterSpacing: -0.8,
  },
  subtitle: { color: COLOR.textTertiary, fontSize: SIZE.sm, fontFamily: FONT.body },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACE.lg,
    paddingBottom: SPACE.sm,
    gap: SPACE.md,
  },
  listHeaderLabel: {
    color: COLOR.textTertiary,
    fontSize: 10,
    fontFamily: FONT.monoMedium,
    letterSpacing: 0.8,
  },
  listHeaderDivider: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: COLOR.border },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    paddingHorizontal: SPACE.lg,
    paddingVertical: 12,
  },
  rowPressed: { backgroundColor: COLOR.bgRowHover },
  stateIcon: {
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateCircle: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: COLOR.amber,
  },
  identifier: {
    color: COLOR.textSecondary,
    fontSize: SIZE.xs,
    fontFamily: FONT.monoMedium,
    letterSpacing: 0.3,
    minWidth: 62,
  },
  issueTitle: {
    flex: 1,
    color: COLOR.text,
    fontSize: SIZE.base,
    fontFamily: FONT.body,
    letterSpacing: -0.1,
  },
  arrow: { color: COLOR.textTertiary, fontSize: 14, fontFamily: FONT.bodyMedium },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: COLOR.border, marginLeft: SPACE.lg },
  actions: {
    padding: SPACE.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLOR.border,
    backgroundColor: COLOR.bgElevated,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.sm,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLOR.accent,
    shadowColor: COLOR.accent,
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
  primaryPressed: { backgroundColor: COLOR.accentHover },
  primaryText: { color: COLOR.text, fontSize: SIZE.sm, fontFamily: FONT.bodySemibold },
  kbd: {
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kbdText: { color: COLOR.text, fontSize: 11, fontFamily: FONT.monoMedium },
});
