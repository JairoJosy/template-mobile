import { useMemo, useState } from 'react';
import { View, ScrollView, StyleSheet, RefreshControl, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarChart } from 'react-native-chart-kit';
import { Text } from '@/components/ui/Text';
import { Card } from '@/components/ui/Card';
import { useAppContext } from '@/contexts/AppContext';
import { ACCENT, BG, TEXT_SECONDARY, TEXT_TERTIARY } from '@/lib/theme';
import { TAB_BAR_CLEARANCE } from '@/components/TabBar';

const screenWidth = Dimensions.get('window').width;

// Mock data for weekly screen time
const weeklyData = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  datasets: [
    {
      data: [3.5, 4.2, 2.8, 5.1, 3.9, 6.2, 4.5], // Hours
    },
  ],
};

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const { state } = useAppContext();

  const todayUsage = weeklyData.datasets[0].data[6]; // Mocking today as Sunday
  const goal = state.dailyScreenTimeGoalHours;
  const isGoalMet = todayUsage <= goal;

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate data fetch
    await new Promise((resolve) => setTimeout(resolve, 500));
    setRefreshing(false);
  };

  const chartConfig = {
    backgroundGradientFrom: BG,
    backgroundGradientTo: BG,
    color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`, // ACCENT color
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false,
    decimalPlaces: 1,
    labelColor: (opacity = 1) => TEXT_SECONDARY,
    propsForBackgroundLines: {
      strokeDasharray: '', // solid background lines
      stroke: 'rgba(255,255,255,0.05)',
    },
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: BG }}
      contentContainerStyle={[
        s.container,
        { paddingTop: insets.top + 16, paddingBottom: TAB_BAR_CLEARANCE + 16 },
      ]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={ACCENT} />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={s.header}>
        <Text style={s.greeting}>Dashboard</Text>
        <Text style={s.subGreeting}>Your daily screen time overview.</Text>
      </View>

      <View style={s.cardGrid}>
        <Card style={s.metricCard}>
          <Text style={s.metricLabel}>TODAY'S USAGE</Text>
          <Text style={[s.metricValue, { color: todayUsage > goal ? '#ef4444' : '#10b981' }]}>
            {todayUsage}h
          </Text>
        </Card>
        <Card style={s.metricCard}>
          <Text style={s.metricLabel}>DAILY GOAL</Text>
          <Text style={s.metricValue}>{goal}h</Text>
        </Card>
      </View>

      <Text style={s.sectionTitle}>Weekly Activity</Text>
      <Card style={s.chartCard}>
        <BarChart
          data={weeklyData}
          width={screenWidth - 60} // Padding considerations
          height={220}
          yAxisLabel=""
          yAxisSuffix="h"
          chartConfig={chartConfig}
          verticalLabelRotation={0}
          showBarTops={false}
          fromZero
          style={{
            marginVertical: 8,
            borderRadius: 16,
            marginLeft: -10,
          }}
        />
      </Card>

      <Text style={s.sectionTitle}>Goal Status</Text>
      <Card style={[s.goalCard, { borderColor: isGoalMet ? '#10b981' : '#ef4444' }]}>
        <Text style={s.goalTitle}>
          {isGoalMet ? "You're on track!" : 'Goal Exceeded'}
        </Text>
        <Text style={s.goalDesc}>
          {isGoalMet
            ? `Keep it under ${goal}h to earn points today.`
            : `You've exceeded your ${goal}h goal. Try a Focus Session to get back on track!`}
        </Text>
      </Card>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { paddingHorizontal: 20, gap: 14 },
  header: { gap: 4, marginBottom: 4 },
  greeting: { fontSize: 26, fontWeight: '800', color: '#fff', letterSpacing: -0.6 },
  subGreeting: { fontSize: 14, color: TEXT_SECONDARY },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: TEXT_TERTIARY,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 8,
  },
  cardGrid: { flexDirection: 'row', gap: 10 },
  metricCard: { flex: 1, gap: 3, paddingVertical: 16, paddingHorizontal: 16, alignItems: 'center' },
  metricLabel: { fontSize: 11, color: TEXT_TERTIARY, fontWeight: '600', marginBottom: 4 },
  metricValue: { fontSize: 28, color: '#fff', fontWeight: '700', letterSpacing: -0.5 },
  chartCard: { padding: 10, alignItems: 'center' },
  goalCard: {
    padding: 16,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  goalTitle: { fontSize: 16, fontWeight: '700', color: '#fff', marginBottom: 4 },
  goalDesc: { fontSize: 13, color: TEXT_SECONDARY, lineHeight: 18 },
});
