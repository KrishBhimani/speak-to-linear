import React, { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../store/useAppStore';
import { TaskCard } from '../components/TaskCard';
import { createIssue } from '../services/linear';
import { CONFIG } from '../constants/config';
import { COLOR, FONT, SIZE, SPACE, RADIUS } from '../constants/theme';

export default function PreviewScreen() {
  const router = useRouter();
  const { parsedTasks, projects, todoStateId, updateTask, deleteTask, setCreatedIssues, reset } =
    useAppStore();
  const [isCreating, setIsCreating] = useState(false);

  async function handleConfirm() {
    if (parsedTasks.length === 0) return;
    setIsCreating(true);
    const results = [];
    const failedTitles: string[] = [];
    for (const task of parsedTasks) {
      try {
        const issue = await createIssue(
          task.title,
          CONFIG.LINEAR_TEAM_ID,
          task.projectId,
          todoStateId ?? undefined,
          task.description,
        );
        results.push(issue);
      } catch {
        failedTitles.push(task.title);
      }
    }
    setIsCreating(false);
    setCreatedIssues(results);
    if (failedTitles.length > 0) {
      Alert.alert('Some tasks failed', `Could not create:\n${failedTitles.join('\n')}`);
    }
    if (results.length > 0) router.replace('/done');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => {
            reset();
            router.replace('/');
          }}
          style={({ pressed }) => [styles.backBtn, pressed && styles.backPressed]}
          hitSlop={8}
        >
          <Text style={styles.backIcon}>←</Text>
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.crumb}>VoiceTask</Text>
          <Text style={styles.crumbSep}>/</Text>
          <Text style={styles.crumbActive}>New Issues</Text>
        </View>
        <View style={styles.countPill}>
          <Text style={styles.countPillText}>{parsedTasks.length}</Text>
        </View>
      </View>

      <View style={styles.filterBar}>
        <View style={styles.filterGroup}>
          <View style={styles.filterChip}>
            <View style={[styles.filterDot, { backgroundColor: COLOR.amber }]} />
            <Text style={styles.filterText}>Todo</Text>
          </View>
          <View style={styles.filterChip}>
            <Text style={styles.filterTextMuted}>Parsed from voice</Text>
          </View>
        </View>
        <Text style={styles.sortLabel}>AUTO-ASSIGNED</Text>
      </View>

      <FlatList
        data={parsedTasks}
        keyExtractor={(t) => t.id}
        renderItem={({ item, index }) => (
          <TaskCard
            task={item}
            projects={projects}
            onUpdate={updateTask}
            onDelete={deleteTask}
            index={index}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No tasks to review</Text>
            <Text style={styles.emptyBody}>Re-record to start over.</Text>
          </View>
        }
      />

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.secondaryBtn, pressed && styles.secondaryPressed]}
          onPress={() => {
            reset();
            router.replace('/');
          }}
        >
          <Text style={styles.secondaryText}>Discard</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.confirmBtn,
            (isCreating || parsedTasks.length === 0) && styles.confirmDisabled,
            pressed && !isCreating && styles.confirmPressed,
          ]}
          onPress={handleConfirm}
          disabled={isCreating || parsedTasks.length === 0}
        >
          {isCreating ? (
            <>
              <ActivityIndicator color={COLOR.text} size="small" />
              <Text style={styles.confirmText}>Creating…</Text>
            </>
          ) : (
            <>
              <Text style={styles.confirmText}>
                Create {parsedTasks.length} {parsedTasks.length === 1 ? 'issue' : 'issues'}
              </Text>
              <View style={styles.kbd}>
                <Text style={styles.kbdText}>↵</Text>
              </View>
            </>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLOR.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLOR.border,
    gap: SPACE.md,
  },
  backBtn: {
    width: 26,
    height: 26,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backPressed: { backgroundColor: COLOR.bgRowHover },
  backIcon: { color: COLOR.textSecondary, fontSize: 18, fontFamily: FONT.body, marginTop: -2 },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  crumb: { color: COLOR.textTertiary, fontSize: SIZE.sm, fontFamily: FONT.body },
  crumbSep: { color: COLOR.textTertiary, fontSize: SIZE.sm, fontFamily: FONT.body },
  crumbActive: {
    color: COLOR.text,
    fontSize: SIZE.sm,
    fontFamily: FONT.bodyMedium,
    letterSpacing: -0.1,
  },
  countPill: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 8,
    borderRadius: 11,
    backgroundColor: COLOR.accentSoft,
    borderWidth: 1,
    borderColor: COLOR.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countPillText: {
    color: COLOR.accent,
    fontSize: SIZE.xs,
    fontFamily: FONT.monoMedium,
  },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.md,
    gap: SPACE.sm,
  },
  filterGroup: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, flex: 1 },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLOR.border,
    backgroundColor: COLOR.bgElevated,
  },
  filterDot: { width: 6, height: 6, borderRadius: 3 },
  filterText: { color: COLOR.text, fontSize: SIZE.xs, fontFamily: FONT.bodyMedium },
  filterTextMuted: { color: COLOR.textSecondary, fontSize: SIZE.xs, fontFamily: FONT.body },
  sortLabel: {
    color: COLOR.textTertiary,
    fontSize: 10,
    fontFamily: FONT.monoMedium,
    letterSpacing: 0.8,
  },
  empty: { alignItems: 'center', padding: SPACE.xxxl, gap: 6 },
  emptyTitle: { color: COLOR.text, fontSize: SIZE.md, fontFamily: FONT.bodyMedium },
  emptyBody: { color: COLOR.textTertiary, fontSize: SIZE.sm, fontFamily: FONT.body },
  actions: {
    flexDirection: 'row',
    padding: SPACE.md,
    gap: SPACE.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLOR.border,
    backgroundColor: COLOR.bgElevated,
  },
  secondaryBtn: {
    paddingHorizontal: SPACE.lg,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLOR.border,
    backgroundColor: COLOR.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryPressed: { backgroundColor: COLOR.bgRowHover, borderColor: COLOR.borderStrong },
  secondaryText: {
    color: COLOR.textSecondary,
    fontSize: SIZE.sm,
    fontFamily: FONT.bodyMedium,
  },
  confirmBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.sm,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: COLOR.accent,
    shadowColor: COLOR.accent,
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
  confirmPressed: { backgroundColor: COLOR.accentHover },
  confirmDisabled: { opacity: 0.4, shadowOpacity: 0 },
  confirmText: { color: COLOR.text, fontSize: SIZE.sm, fontFamily: FONT.bodySemibold },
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
