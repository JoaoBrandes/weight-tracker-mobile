import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  ErrorBanner,
  JournalCard,
  JournalScreen,
  LoadingView,
  LocalFooter,
  PrimaryButton,
  SegmentedControl,
  TextField,
  useJournalColors,
} from '@/components/journal-ui';
import { WeightChart } from '@/components/weight-chart';
import { JournalRadius, JournalSpacing } from '@/constants/journal';
import { useWeightJournal } from '@/hooks/use-weight-journal';
import { formatLongDate, formatShortDate, getBmiCategory } from '@/utils/journal';

type Range = '4w' | '8w' | 'all';

export default function HistoryScreen() {
  const { loading } = useWeightJournal();

  if (loading) {
    return (
      <JournalScreen>
        <LoadingView />
      </JournalScreen>
    );
  }

  return <HistoryContent />;
}

function HistoryContent() {
  const { entries, goalWeight, heightCm, error, saveGoal, deleteEntry } =
    useWeightJournal();
  const colors = useJournalColors();
  const latest = entries[entries.length - 1];
  const first = entries[0];
  const [range, setRange] = useState<Range>('8w');
  const [selectedDate, setSelectedDate] = useState(latest?.date ?? '');
  const [goalEditing, setGoalEditing] = useState(false);
  const [goalInput, setGoalInput] = useState(goalWeight.toFixed(1));
  const [saveError, setSaveError] = useState<Error | null>(null);

  const filteredEntries = useMemo(() => {
    if (range === '4w') return entries.slice(-5);
    if (range === '8w') return entries.slice(-9);
    return entries;
  }, [entries, range]);

  const selectedEntry =
    filteredEntries.find((entry) => entry.date === selectedDate) ?? latest;
  const recentEntries = entries.slice(-4).reverse();
  const delta = latest && first ? latest.weight - first.weight : 0;
  const remaining = latest ? latest.weight - goalWeight : 0;
  const totalToLose = first ? first.weight - goalWeight : 0;
  const progress =
    latest && first && totalToLose > 0
      ? Math.max(0, Math.min(100, ((first.weight - latest.weight) / totalToLose) * 100))
      : latest && remaining <= 0
        ? 100
        : 0;
  const heightM = heightCm / 100;
  const bmi = latest && heightM > 0 ? latest.weight / (heightM * heightM) : 0;
  const bmiCategory = latest ? getBmiCategory(bmi) : { label: 'Sem dados', tone: 'neutral' as const };

  async function handleSaveGoal() {
    const value = Number(goalInput);
    if (!Number.isFinite(value) || value <= 25 || value > 250) {
      setSaveError(new Error('Informe uma meta entre 25 e 250 kg.'));
      return;
    }

    try {
      setSaveError(null);
      await saveGoal(Number(value.toFixed(1)));
      setGoalInput(value.toFixed(1));
      setGoalEditing(false);
    } catch (caught) {
      setSaveError(caught instanceof Error ? caught : new Error('Não foi possível salvar a meta.'));
    }
  }

  function handleDeleteEntry(entry: (typeof entries)[number]) {
    Alert.alert(
      'Excluir registro?',
      `Remover o peso de ${formatShortDate(entry.date)} (${entry.weight.toFixed(1)} kg)?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            void deleteEntry(entry.date).catch((caught) => {
              setSaveError(
                caught instanceof Error
                  ? caught
                  : new Error('Não foi possível remover o registro.')
              );
            });
          },
        },
      ]
    );
  }

  const displayError = saveError ?? error;

  return (
    <JournalScreen
      footer={
        <PrimaryButton
          label="Registrar novo peso"
          icon={{ ios: 'plus', android: 'add', web: 'add' }}
          onPress={() => router.push('/log-weight')}
        />
      }>
      <View style={styles.appHeader}>
        <Text style={[styles.appTitle, { color: colors.onSurface }]}>Diário de Peso</Text>
        <View style={[styles.localChip, { backgroundColor: colors.surfaceLow }]}>
          <SymbolView
            name={{ ios: 'iphone', android: 'smartphone', web: 'smartphone' }}
            tintColor={colors.onSurfaceVariant}
            size={16}
          />
          <Text style={[styles.localChipText, { color: colors.onSurfaceVariant }]}>
            Salvo no aparelho
          </Text>
        </View>
      </View>

      {displayError ? <ErrorBanner message={displayError.message} /> : null}

      <JournalCard style={styles.heroCard}>
        <View style={styles.cardHeader}>
          <Text style={[styles.label, { color: colors.onSurfaceVariant }]}>Peso atual</Text>
          <Text style={[styles.label, { color: colors.onSurfaceVariant }]}>
            {latest ? formatShortDate(latest.date) : 'Sem registros'}
          </Text>
        </View>
        <View style={styles.weightRow}>
          <Text style={[styles.weightValue, { color: colors.onSurface }]}>
            {latest ? latest.weight.toFixed(1) : '--'}
          </Text>
          <Text style={[styles.unitText, { color: colors.onSurfaceVariant }]}>kg</Text>
        </View>
        <View style={styles.cardHeader}>
          {latest && first ? (
            <View style={[styles.deltaBadge, { backgroundColor: colors.secondaryContainer }]}>
              <SymbolView
                name={{
                  ios: delta <= 0 ? 'arrow.down.right' : 'arrow.up.right',
                  android: delta <= 0 ? 'trending_down' : 'trending_up',
                  web: delta <= 0 ? 'trending_down' : 'trending_up',
                }}
                tintColor={colors.onSecondaryContainer}
                size={16}
              />
              <Text style={[styles.deltaText, { color: colors.onSecondaryContainer }]}>
                {delta <= 0 ? '-' : '+'}
                {Math.abs(delta).toFixed(1)} kg no total
              </Text>
            </View>
          ) : (
            <Text style={[styles.smallText, { color: colors.onSurfaceVariant }]}>
              Sem registros
            </Text>
          )}
          <Text style={[styles.smallText, { color: colors.onSurfaceVariant }]}>
            {first ? `Início ${first.weight.toFixed(1)}` : 'Início --'}
          </Text>
        </View>

        <View style={[styles.goalSection, { borderTopColor: colors.outlineVariant }]}>
          <View style={styles.goalHeader}>
            <Text style={[styles.label, { color: colors.onSurface }]}>
              Meta {goalWeight.toFixed(1)} kg ·{' '}
              {latest
                ? remaining <= 0
                  ? 'Atingida!'
                  : `Faltam ${remaining.toFixed(1)} kg`
                : 'Sem peso registrado'}
            </Text>
            <Pressable onPress={() => setGoalEditing((current) => !current)}>
              <Text style={[styles.editLink, { color: colors.primary }]}>Editar meta</Text>
            </Pressable>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: colors.surfaceContainer }]}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress}%`, backgroundColor: colors.primary },
              ]}
            />
          </View>
          {goalEditing ? (
            <View style={styles.goalForm}>
              <TextField
                label="Peso meta"
                unit="kg"
                value={goalInput}
                onChangeText={setGoalInput}
                keyboardType="decimal-pad"
                containerStyle={{ flex: 1 }}
              />
              <PrimaryButton label="Salvar" onPress={handleSaveGoal} />
            </View>
          ) : null}
        </View>
      </JournalCard>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/bmi')}
        style={({ pressed }) => [
          styles.bmiCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.outlineVariant,
            opacity: pressed ? 0.8 : 1,
          },
        ]}>
        <View style={styles.bmiCardLeft}>
          <View style={[styles.iconCircle, { backgroundColor: colors.surfaceContainer }]}>
            <SymbolView
              name={{ ios: 'function', android: 'calculate', web: 'calculate' }}
              tintColor={colors.primary}
              size={20}
            />
          </View>
          <View>
            <Text style={[styles.title, { color: colors.onSurface }]}>
              Calculadora de IMC
            </Text>
            <Text style={[styles.smallText, { color: colors.onSurfaceVariant }]}>
              Ver altura e faixa saudável
            </Text>
          </View>
        </View>
        <View style={styles.bmiCardRight}>
          <View style={styles.bmiReadout}>
            <Text style={[styles.mono, { color: colors.onSurface }]}>
              {latest ? bmi.toFixed(1) : '--'}
            </Text>
            <Text
              style={[
                styles.smallText,
                {
                  color:
                    bmiCategory.tone === 'success'
                      ? colors.success
                      : bmiCategory.tone === 'warning'
                        ? colors.accent
                        : bmiCategory.tone === 'error'
                          ? colors.error
                          : colors.onSurfaceVariant,
                },
              ]}>
              {bmiCategory.label}
            </Text>
          </View>
          <SymbolView
            name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
            tintColor={colors.onSurfaceVariant}
            size={20}
          />
        </View>
      </Pressable>

      <JournalCard>
        <View style={styles.cardHeader}>
          <Text style={[styles.title, { color: colors.onSurface }]}>Histórico de peso</Text>
          <SegmentedControl
            options={[
              { value: '4w', label: '4S' },
              { value: '8w', label: '8S' },
              { value: 'all', label: 'Tudo' },
            ]}
            value={range}
            onChange={(value) => setRange(value as Range)}
          />
        </View>
        {selectedEntry ? (
          <View style={[styles.chartReadout, { backgroundColor: colors.surfaceLow }]}>
            <Text style={[styles.smallText, { color: colors.onSurfaceVariant }]}>
              {formatLongDate(selectedEntry.date)}
            </Text>
            <Text style={[styles.mono, { color: colors.primary }]}>
              {`${selectedEntry.weight.toFixed(1)} kg`}
            </Text>
          </View>
        ) : null}
        <WeightChart
          entries={filteredEntries}
          goalWeight={goalWeight}
          selectedDate={selectedEntry?.date ?? ''}
          onSelect={setSelectedDate}
        />
        {entries.length === 0 ? (
          <Text style={[styles.emptyChartMessage, { color: colors.onSurfaceVariant }]}>
            Adicione seu peso para começar
          </Text>
        ) : null}
      </JournalCard>

      <View style={styles.recentSection}>
        <View style={styles.cardHeader}>
          <Text style={[styles.title, { color: colors.onSurface }]}>Registros recentes</Text>
          <Text style={[styles.smallText, { color: colors.onSurfaceVariant }]}>
            {entries.length} {entries.length === 1 ? 'registro' : 'registros'}
          </Text>
        </View>
        {recentEntries.map((entry, index) => {
          const previous = recentEntries[index + 1];
          const entryDelta = previous ? entry.weight - previous.weight : null;
          return (
            <View
              key={entry.date}
              style={[
                styles.entryCard,
                { backgroundColor: colors.surface, borderColor: colors.outlineVariant },
              ]}>
              <View>
                <Text style={[styles.entryDate, { color: colors.onSurface }]}>
                  {formatShortDate(entry.date)}
                </Text>
                <Text style={[styles.smallText, { color: colors.onSurfaceVariant }]}>
                  {entry.note || 'Pesagem'}
                </Text>
              </View>
              <View style={styles.entryActions}>
                <View style={styles.entryWeight}>
                  <Text style={[styles.mono, { color: colors.onSurface }]}>
                    {entry.weight.toFixed(1)} kg
                  </Text>
                  {entryDelta !== null ? (
                    <Text style={[styles.smallText, { color: colors.onSurfaceVariant }]}>
                      {entryDelta > 0 ? '+' : ''}
                      {entryDelta.toFixed(1)} kg
                    </Text>
                  ) : null}
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Excluir registro de ${formatShortDate(entry.date)}`}
                  onPress={() => handleDeleteEntry(entry)}
                  style={({ pressed }) => [
                    styles.deleteButton,
                    {
                      backgroundColor: colors.errorContainer,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}>
                  <SymbolView
                    name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                    tintColor={colors.onErrorContainer}
                    size={18}
                  />
                </Pressable>
              </View>
            </View>
          );
        })}
      </View>

      <LocalFooter />
    </JournalScreen>
  );
}

const styles = StyleSheet.create({
  appHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: JournalSpacing.md,
  },
  appTitle: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
  },
  localChip: {
    borderRadius: JournalRadius.full,
    paddingHorizontal: JournalSpacing.md,
    paddingVertical: JournalSpacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: JournalSpacing.xs,
  },
  localChipText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
  },
  heroCard: {
    shadowColor: '#1A1B23',
    shadowOpacity: 0.08,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 12 },
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: JournalSpacing.sm,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: JournalSpacing.sm,
  },
  weightValue: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '700',
  },
  unitText: {
    fontSize: 16,
    lineHeight: 24,
  },
  deltaBadge: {
    borderRadius: JournalRadius.full,
    paddingHorizontal: JournalSpacing.md,
    paddingVertical: JournalSpacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: JournalSpacing.xs,
  },
  deltaText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  smallText: {
    fontSize: 12,
    lineHeight: 16,
  },
  goalSection: {
    borderTopWidth: 1,
    paddingTop: JournalSpacing.md,
    gap: JournalSpacing.sm,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: JournalSpacing.sm,
  },
  editLink: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  progressTrack: {
    height: 8,
    borderRadius: JournalRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: JournalRadius.full,
  },
  goalForm: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: JournalSpacing.sm,
  },
  bmiCard: {
    borderRadius: JournalRadius.xl,
    borderWidth: 1,
    paddingHorizontal: JournalSpacing.xl,
    paddingVertical: JournalSpacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: JournalSpacing.md,
  },
  bmiCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: JournalSpacing.md,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: JournalRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  bmiCardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: JournalSpacing.sm,
  },
  bmiReadout: {
    alignItems: 'flex-end',
  },
  mono: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  chartReadout: {
    borderRadius: JournalRadius.md,
    paddingHorizontal: JournalSpacing.md,
    paddingVertical: JournalSpacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  recentSection: {
    gap: JournalSpacing.md,
  },
  entryCard: {
    borderRadius: JournalRadius.md,
    borderWidth: 1,
    paddingHorizontal: JournalSpacing.lg,
    paddingVertical: JournalSpacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  entryDate: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  entryWeight: {
    alignItems: 'flex-end',
  },
  entryActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: JournalSpacing.md,
  },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: JournalRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyChartMessage: {
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
});
