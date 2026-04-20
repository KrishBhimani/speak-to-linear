import React from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { LinearProject } from '../types';
import { COLOR, FONT, SIZE, SPACE, RADIUS } from '../constants/theme';

interface Props {
  visible: boolean;
  projects: LinearProject[];
  selectedId: string;
  onSelect: (id: string, name: string) => void;
  onClose: () => void;
}

function hashColor(str: string): string {
  const palette = ['#5E6AD2', '#4CB782', '#F2994A', '#EB5757', '#BB86FC', '#26B5CE', '#E679B8'];
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return palette[Math.abs(h) % palette.length];
}

export function ProjectPicker({ visible, projects, selectedId, onSelect, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable testID="picker-backdrop" style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.grip} />
          <View style={styles.heading}>
            <Text style={styles.headingLabel}>Project</Text>
            <Text style={styles.headingCount}>{projects.length}</Text>
          </View>
          <FlatList
            data={projects}
            keyExtractor={(p) => p.id}
            ItemSeparatorComponent={() => <View style={styles.sep} />}
            renderItem={({ item }) => {
              const selected = item.id === selectedId;
              return (
                <Pressable
                  style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
                  onPress={() => onSelect(item.id, item.name)}
                >
                  <View style={[styles.dot, { backgroundColor: hashColor(item.id) }]} />
                  <Text style={styles.optionText} numberOfLines={1}>
                    {item.name}
                  </Text>
                  {selected && <Text style={styles.check}>✓</Text>}
                </Pressable>
              );
            }}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLOR.bgOverlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLOR.bgElevated,
    borderTopLeftRadius: RADIUS.xl + 2,
    borderTopRightRadius: RADIUS.xl + 2,
    paddingTop: SPACE.sm,
    paddingBottom: SPACE.xl,
    maxHeight: '62%',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLOR.border,
  },
  grip: {
    alignSelf: 'center',
    width: 36,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLOR.borderStrong,
    marginBottom: SPACE.md,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACE.lg,
    paddingBottom: SPACE.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLOR.border,
  },
  headingLabel: {
    color: COLOR.textSecondary,
    fontSize: SIZE.xs,
    fontFamily: FONT.bodyMedium,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  headingCount: {
    color: COLOR.textTertiary,
    fontSize: SIZE.xs,
    fontFamily: FONT.monoMedium,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    paddingVertical: 11,
    paddingHorizontal: SPACE.lg,
  },
  optionPressed: { backgroundColor: COLOR.bgRowHover },
  dot: { width: 8, height: 8, borderRadius: 4 },
  optionText: {
    flex: 1,
    color: COLOR.text,
    fontSize: SIZE.md,
    fontFamily: FONT.body,
    letterSpacing: -0.1,
  },
  check: {
    color: COLOR.accent,
    fontSize: SIZE.md,
    fontFamily: FONT.bodySemibold,
  },
  sep: { height: StyleSheet.hairlineWidth, backgroundColor: COLOR.border, marginLeft: SPACE.lg + 20 },
});
