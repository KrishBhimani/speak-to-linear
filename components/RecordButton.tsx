import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLOR, FONT, SIZE, SPACE, RADIUS } from '../constants/theme';

interface Props {
  onPress: () => void;
  isRecording: boolean;
}

function useBarAnim(isActive: boolean, delay: number) {
  const value = useRef(new Animated.Value(0.25)).current;
  useEffect(() => {
    if (isActive) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(value, {
            toValue: 1,
            duration: 420,
            delay,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
          Animated.timing(value, {
            toValue: 0.3,
            duration: 420,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
        ]),
      );
      loop.start();
      return () => loop.stop();
    }
    Animated.timing(value, { toValue: 0.25, duration: 220, useNativeDriver: false }).start();
  }, [isActive, delay, value]);
  return value;
}

export function RecordButton({ onPress, isRecording }: Props) {
  const ring = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(ring, {
      toValue: isRecording ? 1 : 0,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [isRecording, ring]);

  const bar1 = useBarAnim(isRecording, 0);
  const bar2 = useBarAnim(isRecording, 120);
  const bar3 = useBarAnim(isRecording, 240);
  const bar4 = useBarAnim(isRecording, 60);
  const bar5 = useBarAnim(isRecording, 180);

  const ringColor = ring.interpolate({
    inputRange: [0, 1],
    outputRange: [COLOR.borderStrong, COLOR.red],
  });
  const bgColor = ring.interpolate({
    inputRange: [0, 1],
    outputRange: [COLOR.bgElevated, COLOR.redSoft],
  });

  return (
    <View style={styles.container}>
      <Pressable
        testID="record-button"
        onPress={onPress}
        style={({ pressed }) => [{ opacity: pressed ? 0.88 : 1 }]}
      >
        <Animated.View
          style={[
            styles.ring,
            {
              borderColor: ringColor as unknown as string,
              backgroundColor: bgColor as unknown as string,
            },
          ]}
        >
          <View style={styles.barsRow}>
            {[bar1, bar2, bar3, bar4, bar5].map((v, i) => (
              <Animated.View
                key={i}
                style={[
                  styles.bar,
                  {
                    height: v.interpolate({ inputRange: [0, 1], outputRange: [12, 44] }),
                    backgroundColor: isRecording ? COLOR.red : COLOR.textSecondary,
                    opacity: isRecording ? 1 : 0.55,
                  },
                ]}
              />
            ))}
          </View>
        </Animated.View>
      </Pressable>
      <View style={styles.hint}>
        <Text testID="record-label" style={styles.hintLabel}>
          {isRecording ? 'Tap to Stop' : 'Tap to Record'}
        </Text>
        <View style={styles.hintRow}>
          <View style={styles.kbd}>
            <Text style={styles.kbdText}>Hold</Text>
          </View>
          <Text style={styles.hintSub}>
            {isRecording ? 'listening…' : 'speak your tasks'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: SPACE.xl },
  ring: {
    width: 148,
    height: 148,
    borderRadius: 74,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 50,
  },
  bar: {
    width: 3,
    borderRadius: 1.5,
  },
  hint: { alignItems: 'center', gap: SPACE.sm },
  hintLabel: {
    color: COLOR.text,
    fontSize: SIZE.md,
    fontFamily: FONT.bodyMedium,
    letterSpacing: -0.1,
  },
  hintRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  kbd: {
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLOR.border,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: COLOR.bgElevated,
  },
  kbdText: {
    color: COLOR.textSecondary,
    fontSize: SIZE.xs,
    fontFamily: FONT.monoMedium,
    letterSpacing: 0.2,
  },
  hintSub: {
    color: COLOR.textTertiary,
    fontSize: SIZE.sm,
    fontFamily: FONT.body,
  },
});
