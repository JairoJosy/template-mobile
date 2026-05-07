import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, AppState, AppStateStatus, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAppContext } from '@/contexts/AppContext';
import { ACCENT, BG, TEXT_SECONDARY, TEXT_TERTIARY } from '@/lib/theme';
import { TAB_BAR_CLEARANCE } from '@/components/TabBar';

const FOCUS_DURATION_MINUTES = 25;
const GRACE_PERIOD_SECONDS = 10;
const POINTS_PER_SESSION = 50;

export default function FocusScreen() {
  const insets = useSafeAreaInsets();
  const { recordSession } = useAppContext();

  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(FOCUS_DURATION_MINUTES * 60);
  const [graceTimeLeft, setGraceTimeLeft] = useState(0);

  const appState = useRef(AppState.currentState);
  const backgroundTime = useRef<number | null>(null);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      // Session Complete!
      setIsActive(false);
      recordSession(FOCUS_DURATION_MINUTES, POINTS_PER_SESSION);
      Alert.alert('Session Complete!', `Great job! You earned ${POINTS_PER_SESSION} points.`);
      setTimeLeft(FOCUS_DURATION_MINUTES * 60);
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft, recordSession]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (!isActive) return;

      if (
        appState.current.match(/active/) &&
        nextAppState.match(/inactive|background/)
      ) {
        // App went to background
        backgroundTime.current = Date.now();
        setGraceTimeLeft(GRACE_PERIOD_SECONDS);
      } else if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        // App came to foreground
        if (backgroundTime.current) {
          const timeInBackground = (Date.now() - backgroundTime.current) / 1000;
          if (timeInBackground > GRACE_PERIOD_SECONDS) {
            // Failed session
            setIsActive(false);
            setTimeLeft(FOCUS_DURATION_MINUTES * 60);
            Alert.alert('Focus Broken', 'You left the app for too long. Focus session failed.');
          } else {
            // Survived grace period
            Alert.alert('Warning', 'Stay in the app to keep your focus session active!');
          }
        }
        backgroundTime.current = null;
        setGraceTimeLeft(0);
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [isActive]);

  const toggleTimer = () => {
    if (isActive) {
      Alert.alert(
        'Give up?',
        'Are you sure you want to end this focus session early? You will lose your progress.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Give Up',
            style: 'destructive',
            onPress: () => {
              setIsActive(false);
              setTimeLeft(FOCUS_DURATION_MINUTES * 60);
            },
          },
        ]
      );
    } else {
      setIsActive(true);
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = 1 - timeLeft / (FOCUS_DURATION_MINUTES * 60);

  return (
    <View style={[s.container, { paddingTop: insets.top + 16, paddingBottom: TAB_BAR_CLEARANCE }]}>
      <View style={s.header}>
        <Text style={s.title}>Focus Session</Text>
        <Text style={s.subtitle}>Stay in the app to block distractions.</Text>
      </View>

      <View style={s.timerContainer}>
        {/* Simple Circle Progress Indicator */}
        <View style={s.circleOuter}>
          <View style={[s.circleProgress, { transform: [{ scale: 0.9 + progress * 0.1 }] }]} />
          <View style={s.circleInner}>
            <Text style={s.timeText}>
              {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
            </Text>
            <Text style={s.timeLabel}>{isActive ? 'Focusing...' : 'Ready to focus'}</Text>
          </View>
        </View>
      </View>

      <View style={s.controlsContainer}>
        <Button
          variant={isActive ? 'destructive' : 'primary'}
          onPress={toggleTimer}
          style={s.button}
          label={isActive ? 'Give Up' : 'Start Focus'}
        />
      </View>

      <Card style={s.infoCard}>
        <Text style={s.infoTitle}>Rules</Text>
        <Text style={s.infoText}>• Stay on this screen.</Text>
        <Text style={s.infoText}>• Do not switch apps or close your phone.</Text>
        <Text style={s.infoText}>• You have a 10s grace period if you accidentally leave.</Text>
        <Text style={s.infoText}>• Earn {POINTS_PER_SESSION} pts for completion!</Text>
      </Card>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG, paddingHorizontal: 20 },
  header: { alignItems: 'center', marginTop: 20, marginBottom: 40 },
  title: { fontSize: 24, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 14, color: TEXT_SECONDARY, marginTop: 4 },
  timerContainer: { alignItems: 'center', justifyContent: 'center', marginVertical: 40 },
  circleOuter: {
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleProgress: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 140,
    backgroundColor: ACCENT,
    opacity: 0.2,
  },
  circleInner: {
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: BG,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  timeText: { fontSize: 56, fontWeight: '800', color: '#fff', fontVariant: ['tabular-nums'] },
  timeLabel: { fontSize: 16, color: ACCENT, fontWeight: '600', marginTop: 8 },
  controlsContainer: { alignItems: 'center', marginBottom: 40 },
  button: { width: 200, height: 56 },
  buttonText: { fontSize: 18, fontWeight: '700', color: '#fff' },
  infoCard: { padding: 20 },
  infoTitle: { fontSize: 16, fontWeight: '700', color: '#fff', marginBottom: 12 },
  infoText: { fontSize: 14, color: TEXT_SECONDARY, marginBottom: 6, lineHeight: 20 },
});
