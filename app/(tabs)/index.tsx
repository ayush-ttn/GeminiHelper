import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View as RNView,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera } from 'lucide-react-native';

import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import {
  generateNextScavengerTarget,
  judgeCapture,
  type CaptureJudgment,
} from '@/src/services/GeminiService';

async function playSuccessFeedback() {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    /* simulators / unsupported */
  }
}

function alertError(title: string, message: string) {
  Alert.alert(title, message);
}

export default function ScavengerHuntScreen() {
  const colorScheme = useColorScheme();
  const tint = Colors[colorScheme].tint;
  const surface =
    colorScheme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';

  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();

  const [score, setScore] = useState(0);
  const [targetItem, setTargetItem] = useState<string | null>(null);
  const [targetError, setTargetError] = useState<string | null>(null);
  const [loadingTarget, setLoadingTarget] = useState(true);

  const [capturing, setCapturing] = useState(false);
  const [judgment, setJudgment] = useState<CaptureJudgment | null>(null);
  const [judgeError, setJudgeError] = useState<string | null>(null);

  const loadNewTarget = useCallback(async (previous?: string | null) => {
    setLoadingTarget(true);
    setTargetError(null);
    setJudgment(null);
    setJudgeError(null);
    try {
      const item = await generateNextScavengerTarget(previous ?? undefined);
      setTargetItem(item);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not load target';
      setTargetError(message);
      alertError('Target error', message);
    } finally {
      setLoadingTarget(false);
    }
  }, []);

  useEffect(() => {
    void loadNewTarget();
  }, [loadNewTarget]);

  const onCapture = useCallback(async () => {
    if (capturing) {
      return;
    }
    if (Platform.OS === 'web') {
      alertError(
        'Camera',
        'Use Expo Go on a phone to capture photos for this game.',
      );
      return;
    }
    if (!targetItem) {
      alertError('Not ready', 'Wait until a target item appears.');
      return;
    }
    if (loadingTarget) {
      alertError('Not ready', 'Still loading the next target.');
      return;
    }
    if (!cameraRef.current) {
      alertError('Camera', 'Camera is not ready yet. Try again in a moment.');
      return;
    }

    setCapturing(true);
    setJudgeError(null);
    setJudgment(null);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.55,
      });
      if (!photo?.base64) {
        throw new Error(
          'No image data from camera. Try disabling low-power mode or restarting the app.',
        );
      }
      const format = photo.format === 'png' ? 'image/png' : 'image/jpeg';
      const verdict = await judgeCapture(targetItem, photo.base64, format);
      setJudgment(verdict);

      if (verdict.success) {
        await playSuccessFeedback();
        setScore((s) => s + verdict.points);
        await loadNewTarget(targetItem);
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Capture failed';
      setJudgeError(message);
      alertError('Capture / Gemini', message);
    } finally {
      setCapturing(false);
    }
  }, [targetItem, capturing, loadNewTarget, loadingTarget]);

  if (!permission) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={tint} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Camera size={48} color={tint} strokeWidth={1.5} />
        <Text style={styles.permissionTitle}>Camera access</Text>
        <Text style={styles.permissionBody}>
          The scavenger hunt needs the camera to photograph your finds.
        </Text>
        <Pressable
          style={[styles.primaryButton, { backgroundColor: tint }]}
          onPress={() => void requestPermission()}>
          <Text style={styles.primaryButtonLabel}>Allow camera</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.root}>
        <RNView style={[styles.scoreBar, { backgroundColor: surface }]}>
          <Text style={styles.scoreLabel}>Score</Text>
          <Text style={[styles.scoreValue, { color: tint }]}>{score}</Text>
        </RNView>

        <View style={[styles.targetCard, { borderColor: surface }]}>
          <Text style={styles.targetLabel}>Target item</Text>
          {loadingTarget && !targetItem ?
            <ActivityIndicator style={styles.targetSpinner} color={tint} />
          : targetError && !targetItem ?
            <>
              <Text style={styles.errorText}>{targetError}</Text>
              <Pressable
                style={[styles.secondaryButton, { borderColor: tint }]}
                onPress={() => void loadNewTarget()}>
                <Text style={[styles.secondaryLabel, { color: tint }]}>
                  Retry
                </Text>
              </Pressable>
            </>
          : <>
              <Text style={styles.targetText}>Find: {targetItem}</Text>
            </>
          }
        </View>

        <RNView style={styles.cameraShell}>
          {Platform.OS === 'web' ?
            <View style={styles.webCameraFallback}>
              <Text style={styles.webCameraText}>
                Camera preview runs best in the Expo Go app on a device. On
                web, use a physical phone for the full game.
              </Text>
            </View>
          : <CameraView
              ref={cameraRef}
              style={styles.camera}
              facing="back"
              mode="picture"
              onMountError={(event) => {
                alertError(
                  'Camera error',
                  event.message || 'Could not start the camera.',
                );
              }}
            />
          }
        </RNView>

        <Pressable
          style={[
            styles.captureOuter,
            {
              borderColor: tint,
              opacity:
                !targetItem || loadingTarget || capturing ? 0.45 : 1,
            },
          ]}
          onPress={() => void onCapture()}
          disabled={!targetItem || loadingTarget || capturing}>
          <RNView style={[styles.captureInner, { backgroundColor: tint }]}>
            {capturing ?
              <ActivityIndicator color="#fff" />
            : null}
          </RNView>
        </Pressable>
        <Text style={styles.captureHint}>
          {capturing ? 'Checking with Gemini…' : 'Capture'}
        </Text>

        {judgment ?
          <View style={[styles.feedback, { backgroundColor: surface }]}>
            <Text
              style={
                judgment.success ? styles.feedbackSuccess : styles.feedbackFail
              }>
              {judgment.success ? 'Nice find!' : 'Not quite'}
            </Text>
            <Text style={styles.feedbackReason}>{judgment.reasoning}</Text>
            {!judgment.success ?
              <Text style={styles.feedbackPointsHint}>
                Try another angle or a clearer match.
              </Text>
            : null}
          </View>
        : null}

        {judgeError ?
          <View style={[styles.feedback, { backgroundColor: surface }]}>
            <Text style={styles.errorText}>{judgeError}</Text>
          </View>
        : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  root: {
    flex: 1,
    minHeight: 520,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  scoreBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginBottom: 16,
  },
  scoreLabel: {
    fontSize: 16,
    fontWeight: '600',
    opacity: 0.8,
  },
  scoreValue: {
    fontSize: 28,
    fontWeight: '800',
  },
  targetCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    minHeight: 120,
    justifyContent: 'center',
  },
  targetLabel: {
    fontSize: 13,
    fontWeight: '600',
    opacity: 0.55,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  targetText: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
  },
  targetSpinner: {
    marginVertical: 12,
  },
  cameraShell: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000',
    minHeight: 280,
  },
  camera: {
    flex: 1,
  },
  webCameraFallback: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  webCameraText: {
    color: '#fff',
    textAlign: 'center',
    lineHeight: 22,
    opacity: 0.9,
  },
  captureOuter: {
    alignSelf: 'center',
    marginTop: 18,
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureInner: {
    flex: 1,
    width: '100%',
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureHint: {
    textAlign: 'center',
    marginTop: 8,
    fontSize: 14,
    opacity: 0.65,
  },
  feedback: {
    marginTop: 16,
    padding: 14,
    borderRadius: 12,
    gap: 6,
  },
  feedbackSuccess: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2e7d32',
  },
  feedbackFail: {
    fontSize: 16,
    fontWeight: '700',
    color: '#c62828',
  },
  feedbackReason: {
    fontSize: 15,
    lineHeight: 22,
  },
  feedbackPointsHint: {
    fontSize: 13,
    opacity: 0.7,
    marginTop: 4,
  },
  errorText: {
    color: '#c62828',
    fontSize: 14,
    lineHeight: 20,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  permissionBody: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    opacity: 0.8,
    maxWidth: 300,
  },
  primaryButton: {
    marginTop: 8,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
  },
  primaryButtonLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    marginTop: 12,
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    borderWidth: 2,
  },
  secondaryLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
});
