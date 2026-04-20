import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ProjectPicker } from './ProjectPicker';
import type { LinearProject, ParsedTask } from '../types';
import { COLOR, FONT, SIZE, SPACE, RADIUS } from '../constants/theme';

interface Props {
  task: ParsedTask;
  projects: LinearProject[];
  onUpdate: (id: string, patch: Partial<Omit<ParsedTask, 'id'>>) => void;
  onDelete: (id: string) => void;
  index?: number;
}

function hashColor(str: string): string {
  const palette = ['#5E6AD2', '#4CB782', '#F2994A', '#EB5757', '#BB86FC', '#26B5CE', '#E679B8'];
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return palette[Math.abs(h) % palette.length];
}

export function TaskCard({ task, projects, onUpdate, onDelete, index = 0 }: Props) {
  const [pickerVisible, setPickerVisible] = useState(false);
  const [expanded, setExpanded] = useState(Boolean(task.description));
  const dotColor = hashColor(task.projectId);
  const identifier = `NEW-${String(index + 1).padStart(2, '0')}`;
  const hasDescription = Boolean(task.description?.trim());

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={styles.stateIcon}>
          <View style={styles.stateCircle} />
          <View style={styles.stateDashedRing} />
        </View>

        <Text style={styles.identifier}>{identifier}</Text>

        <View style={styles.titleCol}>
          <TextInput
            testID={`task-title-${task.id}`}
            style={styles.titleInput}
            value={task.title}
            onChangeText={(title) => onUpdate(task.id, { title })}
            multiline
            placeholder="Task title"
            placeholderTextColor={COLOR.textTertiary}
            selectionColor={COLOR.accent}
          />
          {hasDescription && !expanded && (
            <Pressable onPress={() => setExpanded(true)} style={styles.descPeek}>
              <View style={styles.descIcon}>
                <View style={styles.descLine} />
                <View style={[styles.descLine, { width: 8 }]} />
                <View style={[styles.descLine, { width: 10 }]} />
              </View>
              <Text style={styles.descPeekText} numberOfLines={1}>
                {task.description.replace(/\n+/g, ' · ')}
              </Text>
            </Pressable>
          )}
        </View>

        <Pressable
          style={({ pressed }) => [styles.projectChip, pressed && styles.chipPressed]}
          onPress={() => setPickerVisible(true)}
        >
          <View style={[styles.projectDot, { backgroundColor: dotColor }]} />
          <Text style={styles.projectText} numberOfLines={1}>
            {task.projectName}
          </Text>
        </Pressable>

        <Pressable
          testID={`delete-${task.id}`}
          onPress={() => onDelete(task.id)}
          style={({ pressed }) => [styles.deleteBtn, pressed && styles.deletePressed]}
          hitSlop={8}
        >
          <Text style={styles.deleteText}>×</Text>
        </Pressable>
      </View>

      {expanded && (
        <View style={styles.descExpanded}>
          <View style={styles.descHeader}>
            <Text style={styles.descHeaderLabel}>DESCRIPTION</Text>
            {hasDescription && (
              <Pressable onPress={() => setExpanded(false)} hitSlop={6}>
                <Text style={styles.descCollapse}>Collapse</Text>
              </Pressable>
            )}
          </View>
          <TextInput
            testID={`task-description-${task.id}`}
            style={styles.descInput}
            value={task.description}
            onChangeText={(description) => onUpdate(task.id, { description })}
            multiline
            placeholder="Add context, subtasks, or related notes…"
            placeholderTextColor={COLOR.textTertiary}
            selectionColor={COLOR.accent}
          />
        </View>
      )}

      {!expanded && !hasDescription && (
        <Pressable onPress={() => setExpanded(true)} style={styles.addDescBtn} hitSlop={6}>
          <Text style={styles.addDescPlus}>+</Text>
          <Text style={styles.addDescText}>Add description</Text>
        </Pressable>
      )}

      <ProjectPicker
        visible={pickerVisible}
        projects={projects}
        selectedId={task.projectId}
        onSelect={(id, name) => {
          onUpdate(task.id, { projectId: id, projectName: name });
          setPickerVisible(false);
        }}
        onClose={() => setPickerVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLOR.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACE.md,
    paddingHorizontal: SPACE.lg,
    paddingTop: 11,
    paddingBottom: 8,
  },
  stateIcon: {
    width: 16,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stateCircle: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: COLOR.textSecondary,
    borderStyle: 'dashed',
  },
  stateDashedRing: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: COLOR.border,
  },
  identifier: {
    color: COLOR.textTertiary,
    fontSize: SIZE.xs,
    fontFamily: FONT.monoMedium,
    letterSpacing: 0.3,
    minWidth: 52,
    marginTop: 2,
  },
  titleCol: { flex: 1, gap: 4 },
  titleInput: {
    color: COLOR.text,
    fontSize: SIZE.base,
    fontFamily: FONT.body,
    lineHeight: 18,
    padding: 0,
    letterSpacing: -0.1,
  },
  descPeek: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  descIcon: {
    gap: 1.5,
  },
  descLine: {
    height: 1.5,
    width: 12,
    borderRadius: 1,
    backgroundColor: COLOR.textTertiary,
  },
  descPeekText: {
    color: COLOR.textTertiary,
    fontSize: SIZE.sm,
    fontFamily: FONT.body,
    flex: 1,
  },
  projectChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLOR.border,
    paddingHorizontal: 8,
    paddingVertical: 3,
    maxWidth: 110,
    marginTop: 1,
  },
  chipPressed: { backgroundColor: COLOR.bgRowHover, borderColor: COLOR.borderStrong },
  projectDot: { width: 6, height: 6, borderRadius: 3 },
  projectText: {
    color: COLOR.textSecondary,
    fontSize: SIZE.xs,
    fontFamily: FONT.bodyMedium,
  },
  deleteBtn: {
    width: 22,
    height: 22,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deletePressed: { backgroundColor: COLOR.bgRowHover },
  deleteText: {
    color: COLOR.textTertiary,
    fontSize: 20,
    fontFamily: FONT.body,
    lineHeight: 22,
    marginTop: -2,
  },
  descExpanded: {
    paddingHorizontal: SPACE.lg,
    paddingLeft: SPACE.lg + 16 + SPACE.md + 52 + SPACE.md,
    paddingBottom: SPACE.md,
    gap: 6,
  },
  descHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  descHeaderLabel: {
    color: COLOR.textTertiary,
    fontSize: 10,
    fontFamily: FONT.monoMedium,
    letterSpacing: 0.8,
  },
  descCollapse: {
    color: COLOR.textTertiary,
    fontSize: SIZE.xs,
    fontFamily: FONT.body,
  },
  descInput: {
    color: COLOR.textSecondary,
    fontSize: SIZE.sm,
    fontFamily: FONT.body,
    lineHeight: 19,
    padding: 0,
    minHeight: 36,
    letterSpacing: 0,
  },
  addDescBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACE.lg,
    paddingLeft: SPACE.lg + 16 + SPACE.md + 52 + SPACE.md,
    paddingBottom: SPACE.md,
  },
  addDescPlus: {
    color: COLOR.textTertiary,
    fontSize: SIZE.md,
    fontFamily: FONT.body,
    lineHeight: 16,
  },
  addDescText: {
    color: COLOR.textTertiary,
    fontSize: SIZE.sm,
    fontFamily: FONT.body,
  },
});
