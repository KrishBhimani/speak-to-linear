import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { RecordButton } from '../components/RecordButton';
import { requestMicPermission, startRecording, stopRecording } from '../services/audio';
import { transcribeAudio, parseTasks } from '../services/openai';
import { useAppStore } from '../store/useAppStore';
import { COLOR, FONT, SIZE, SPACE, RADIUS } from '../constants/theme';

export default function HomeScreen() {
  const router = useRouter();
  const projects = useAppStore((s) => s.projects);
  const setParsedTasks = useAppStore((s) => s.setParsedTasks);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState<'transcribing' | 'parsing' | null>(null);

  useEffect(() => {
    requestMicPermission().catch(() => {});
  }, []);

  async function handleStart() {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await startRecording();
      setIsRecording(true);
    } catch {
      Alert.alert('Microphone Error', 'Could not access microphone. Check app permissions.');
    }
  }

  async function handleStop() {
    setIsRecording(false);
    setIsProcessing(true);
    setProcessingStep('transcribing');
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const uri = await stopRecording();
      const transcript = await transcribeAudio(uri);
      if (transcript.trim().length < 3) {
        Alert.alert('Too short', 'Tap to record, speak clearly, then tap again to stop.');
        return;
      }
      setProcessingStep('parsing');
      const tasks = await parseTasks(transcript, projects);
      if (tasks.length === 0) {
        Alert.alert('No tasks found', 'No tasks detected. Try again.');
        return;
      }
      setParsedTasks(tasks);
      router.push('/preview');
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.error('Processing error:', msg);
      Alert.alert('Error', msg);
    } finally {
      setIsProcessing(false);
      setProcessingStep(null);
    }
  }

  function handlePress() {
    if (isProcessing) return;
    if (isRecording) handleStop();
    else handleStart();
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <LinearGradient
        colors={['rgba(94,106,210,0.08)', 'rgba(94,106,210,0)']}
        style={styles.ambient}
        pointerEvents="none"
      />

      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark} />
          <Text style={styles.brand}>VoiceTask</Text>
        </View>
        <View style={styles.teamPill}>
          <View style={styles.teamDot} />
          <Text style={styles.teamText}>{projects.length} projects</Text>
        </View>
      </View>

      <View style={styles.main}>
        <View style={styles.headline}>
          <Text style={styles.eyebrow}>CAPTURE</Text>
          <Text style={styles.title}>Speak it.</Text>
          <Text style={styles.titleFaded}>We file it.</Text>
        </View>

        {isProcessing ? (
          <View style={styles.processing}>
            <ActivityIndicator color={COLOR.accent} />
            <View style={styles.steps}>
              <View style={styles.step}>
                <View style={[styles.stepDot, processingStep === 'transcribing' && styles.stepDotActive]} />
                <Text
                  style={[
                    styles.stepLabel,
                    processingStep === 'transcribing' && styles.stepLabelActive,
                  ]}
                >
                  Transcribing audio
                </Text>
              </View>
              <View style={styles.stepLine} />
              <View style={styles.step}>
                <View style={[styles.stepDot, processingStep === 'parsing' && styles.stepDotActive]} />
                <Text
                  style={[styles.stepLabel, processingStep === 'parsing' && styles.stepLabelActive]}
                >
                  Extracting tasks
                </Text>
              </View>
            </View>
          </View>
        ) : (
          <RecordButton onPress={handlePress} isRecording={isRecording} />
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Voice → Whisper → GPT → Linear</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLOR.bg },
  ambient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 420,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACE.lg,
    paddingTop: SPACE.md,
    paddingBottom: SPACE.sm,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  brandMark: {
    width: 14,
    height: 14,
    borderRadius: 3,
    backgroundColor: COLOR.accent,
    transform: [{ rotate: '45deg' }],
  },
  brand: {
    color: COLOR.text,
    fontSize: SIZE.md,
    fontFamily: FONT.bodySemibold,
    letterSpacing: -0.2,
  },
  teamPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLOR.border,
    backgroundColor: COLOR.bgElevated,
  },
  teamDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: COLOR.green },
  teamText: {
    color: COLOR.textSecondary,
    fontSize: SIZE.xs,
    fontFamily: FONT.bodyMedium,
    letterSpacing: 0.1,
  },
  main: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.xxxl,
    paddingHorizontal: SPACE.xl,
  },
  headline: { alignItems: 'center', gap: SPACE.xs },
  eyebrow: {
    color: COLOR.accent,
    fontSize: SIZE.xs,
    fontFamily: FONT.monoMedium,
    letterSpacing: 2,
    marginBottom: SPACE.xs,
  },
  title: {
    color: COLOR.text,
    fontSize: SIZE.xxxl,
    fontFamily: FONT.displayBold,
    letterSpacing: -1.2,
    lineHeight: 38,
  },
  titleFaded: {
    color: COLOR.textTertiary,
    fontSize: SIZE.xxxl,
    fontFamily: FONT.displayBold,
    letterSpacing: -1.2,
    lineHeight: 38,
  },
  processing: { alignItems: 'center', gap: SPACE.xl },
  steps: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
  },
  step: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  stepDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLOR.borderStrong,
  },
  stepDotActive: { backgroundColor: COLOR.accent },
  stepLabel: {
    color: COLOR.textTertiary,
    fontSize: SIZE.sm,
    fontFamily: FONT.body,
  },
  stepLabelActive: { color: COLOR.text, fontFamily: FONT.bodyMedium },
  stepLine: { width: 24, height: 1, backgroundColor: COLOR.border },
  footer: { alignItems: 'center', paddingBottom: SPACE.md },
  footerText: {
    color: COLOR.textTertiary,
    fontSize: SIZE.xs,
    fontFamily: FONT.mono,
    letterSpacing: 0.4,
  },
});
