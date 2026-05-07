import React from 'react';
import { View, ScrollView, StyleSheet, Alert, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAppContext } from '@/contexts/AppContext';
import { ACCENT, BG, TEXT_SECONDARY, TEXT_TERTIARY } from '@/lib/theme';
import { TAB_BAR_CLEARANCE } from '@/components/TabBar';

const REWARDS = [
  {
    id: '1',
    title: 'Custom App Icon',
    description: 'Unlock the dark mode stealth icon.',
    cost: 100,
    icon: '📱',
  },
  {
    id: '2',
    title: 'Headspace 1-Month',
    description: 'Learn to meditate and focus better.',
    cost: 500,
    icon: '🧘',
  },
  {
    id: '3',
    title: '$5 Coffee Gift Card',
    description: 'Treat yourself to a coffee on us.',
    cost: 1000,
    icon: '☕',
  },
];

export default function RewardsScreen() {
  const insets = useSafeAreaInsets();
  const { state, usePoints } = useAppContext();

  const handleRedeem = (reward: typeof REWARDS[0]) => {
    Alert.alert(
      'Redeem Reward',
      `Are you sure you want to spend ${reward.cost} points on ${reward.title}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Redeem',
          onPress: () => {
            const success = usePoints(reward.cost);
            if (success) {
              Alert.alert('Success!', `You have redeemed ${reward.title}. Check your email for details.`);
            } else {
              Alert.alert('Not enough points', 'Keep focusing to earn more points!');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: BG }}
      contentContainerStyle={[
        s.container,
        { paddingTop: insets.top + 16, paddingBottom: TAB_BAR_CLEARANCE + 16 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={s.header}>
        <Text style={s.title}>Rewards</Text>
        <Text style={s.subtitle}>Trade your focus points for real perks.</Text>
      </View>

      <Card style={s.pointsCard}>
        <Text style={s.pointsLabel}>YOUR BALANCE</Text>
        <Text style={s.pointsValue}>{state.points}</Text>
        <Text style={s.pointsSuffix}>points</Text>
      </Card>

      <Text style={s.sectionTitle}>Available Rewards</Text>

      <View style={s.rewardsList}>
        {REWARDS.map((reward) => {
          const canAfford = state.points >= reward.cost;
          return (
            <Card key={reward.id} style={s.rewardCard}>
              <View style={s.rewardInfo}>
                <Text style={s.rewardEmoji}>{reward.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={s.rewardTitle}>{reward.title}</Text>
                  <Text style={s.rewardDesc}>{reward.description}</Text>
                </View>
              </View>

              <Button
                variant={canAfford ? 'primary' : 'secondary'}
                onPress={() => handleRedeem(reward)}
                style={s.redeemButton}
                label={`${reward.cost} pts`}
              />
            </Card>
          );
        })}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { paddingHorizontal: 20, gap: 14 },
  header: { gap: 4, marginBottom: 10 },
  title: { fontSize: 26, fontWeight: '800', color: '#fff', letterSpacing: -0.6 },
  subtitle: { fontSize: 14, color: TEXT_SECONDARY },
  pointsCard: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: 'rgba(99, 102, 241, 0.1)', // ACCENT tint
    borderColor: 'rgba(99, 102, 241, 0.3)',
    borderWidth: 1,
  },
  pointsLabel: { fontSize: 12, color: ACCENT, fontWeight: '700', letterSpacing: 1, marginBottom: 8 },
  pointsValue: { fontSize: 48, fontWeight: '800', color: '#fff', letterSpacing: -1 },
  pointsSuffix: { fontSize: 14, color: TEXT_SECONDARY, marginTop: 4 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: TEXT_TERTIARY,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 16,
    marginBottom: 8,
  },
  rewardsList: { gap: 12 },
  rewardCard: { padding: 16, gap: 16 },
  rewardInfo: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  rewardEmoji: { fontSize: 32 },
  rewardTitle: { fontSize: 16, fontWeight: '700', color: '#fff', marginBottom: 4 },
  rewardDesc: { fontSize: 13, color: TEXT_SECONDARY, lineHeight: 18 },
  redeemButton: { height: 40 },
  redeemText: { fontSize: 14, fontWeight: '600', color: '#fff' },
  redeemTextDisabled: { color: TEXT_SECONDARY },
});
