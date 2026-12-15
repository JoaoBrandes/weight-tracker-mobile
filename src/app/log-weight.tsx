import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  ErrorBanner,
  JournalCard,
  JournalHeader,
  JournalScreen,
  LoadingView,
  LocalFooter,
  PrimaryButton,
  SegmentedControl,
  StatusBanner,
  TextField,
  useJournalColors,
} from '@/components/journal-ui';
import { JournalRadius, JournalSpacing } from '@/constants/journal';
import { useWeightJournal } from '@/hooks/use-weight-journal';
import { formatLongDate, kgToLbs, lbsToKg, toIsoDate } from '@/utils/journal';

type Unit = 'kg' | 'lbs';

export default function LogWeightScreen() {
  const { loading } = useWeightJournal();

  if (loading) {
    return (
      <JournalScreen>
        <LoadingView />
      </JournalScreen>
    );
  }

  return <LogWeightForm />;
}

function LogWeightForm() {
  const { entries, error, saveEntry } = useWeightJournal();
  const colors = useJournalColors();
  const latest = entries[entries.length - 1];
  const [unit, setUnit] = useState<Unit>('kg');
  const [weight, setWeight] = useState(latest?.weight.toFixed(1) ?? '79.0');
  const [dateIso, setDateIso] = useState(toIsoDate(new Date()));
  const [note, setNote] = useState('');
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);

  const comparisonHint = useMemo(() => {
    if (!latest) return '';
    const value = Number(weight);
    if (!Number.isFinite(value)) return `Último registro foi ${latest.weight.toFixed(1)} kg`;
    const valueKg = unit === 'lbs' ? lbsToKg(value) : value;
    const difference = valueKg - latest.weight;
    const absolute = Math.abs(difference).toFixed(1);
    if (Math.abs(difference) < 0.05) {
      return `Igual ao último registro (${latest.weight.toFixed(1)} kg)`;
    }
    return `${absolute} kg ${difference < 0 ? 'abaixo' : 'acima'} do último registro (${latest.weight.toFixed(1)} kg)`;
  }, [latest, unit, weight]);

  function handleUnitChange(nextUnit: string) {
    if (nextUnit === unit) return;
    const value = Number(weight);
    if (Number.isFinite(value)) {
      const converted = nextUnit === 'lbs' ? kgToLbs(value) : lbsToKg(value);
      setWeight(converted.toFixed(1));
    }
    setUnit(nextUnit as Unit);
  }

  function adjustWeight(delta: number) {
    const current = Number(weight);
    setWeight((Number.isFinite(current) ? current + delta : latest?.weight ?? 79).toFixed(1));
  }

  async function handleSave() {
    const rawWeight = Number(weight);
    if (!Number.isFinite(rawWeight) || rawWeight <= 0) {
      setSaveError(new Error('Informe um peso válido.'));
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) {
      setSaveError(new Error('Informe uma data válida no formato AAAA-MM-DD.'));
      return;
    }

    const weightKg = unit === 'lbs' ? lbsToKg(rawWeight) : rawWeight;
    try {
      setSaveError(null);
      await saveEntry({
        date: dateIso,
        weight: Number(weightKg.toFixed(1)),
        note: note.trim() || 'Pesagem da manhã',
      });
      setSaved(true);
      setTimeout(() => router.replace('/'), 450);
    } catch (caught) {
      setSaveError(caught instanceof Error ? caught : new Error('Não foi possível salvar o peso.'));
    }
  }

  const displayError = saveError ?? error;

  return (
    <JournalScreen>
      <JournalHeader title="Registrar novo peso" onBack={() => router.back()} />

      {displayError ? <ErrorBanner message={displayError.message} /> : null}

      <JournalCard>
        <View style={styles.weightHeader}>
          <Text style={[styles.label, { color: colors.onSurface }]}>Peso de hoje</Text>
          <SegmentedControl
            options={[
              { value: 'kg', label: 'kg' },
              { value: 'lbs', label: 'lbs' },
            ]}
            value={unit}
            onChange={handleUnitChange}
          />
        </View>

        <TextField
          label=""
          unit={unit}
          value={weight}
          onChangeText={setWeight}
          keyboardType="decimal-pad"
          inputMode="decimal"
        />

        <View style={styles.nudgeGrid}>
          {[-0.5, -0.1, 0.1, 0.5].map((delta) => (
            <Pressable
              key={delta}
              onPress={() => adjustWeight(delta)}
              style={[
                styles.nudgeButton,
                {
                  backgroundColor: colors.surfaceLow,
                  borderColor: colors.outlineVariant,
                },
              ]}>
              <Text style={[styles.nudgeText, { color: colors.onSurface }]}>
                {delta > 0 ? '+' : ''}
                {delta.toFixed(1)}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={[styles.hint, { color: colors.onSurfaceVariant }]}>
          {comparisonHint}
        </Text>

        {Platform.OS === 'web' ? (
          <TextField
            label="Data do registro"
            value={dateIso}
            onChangeText={setDateIso}
            placeholder="AAAA-MM-DD"
          />
        ) : (
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.onSurface }]}>Data do registro</Text>
            <Pressable
              onPress={() => setDatePickerOpen(true)}
              style={[
                styles.dateButton,
                { backgroundColor: colors.surface, borderColor: colors.outlineVariant },
              ]}>
              <SymbolView
                name={{
                  ios: 'calendar',
                  android: 'calendar_today',
                  web: 'calendar_today',
                }}
                tintColor={colors.onSurfaceVariant}
                size={20}
              />
              <Text style={[styles.dateText, { color: colors.onSurface }]}>
                {formatLongDate(dateIso)}
              </Text>
            </Pressable>
          </View>
        )}

        <TextField
          label="Observação (opcional)"
          value={note}
          onChangeText={setNote}
          placeholder="Pesagem da manhã"
          maxLength={48}
        />
      </JournalCard>

      {saved ? (
        <StatusBanner message="Peso salvo localmente. Atualizando histórico..." />
      ) : null}

      <PrimaryButton label="Salvar peso" onPress={handleSave} disabled={saved} />
      <LocalFooter />

      {datePickerOpen && Platform.OS !== 'web' ? (
        <DateTimePicker
          value={new Date(`${dateIso}T12:00:00`)}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, selectedDate) => {
            setDatePickerOpen(false);
            if (event.type !== 'dismissed' && selectedDate) {
              setDateIso(toIsoDate(selectedDate));
            }
          }}
        />
      ) : null}
    </JournalScreen>
  );
}

const styles = StyleSheet.create({
  weightHeader: {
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
  nudgeGrid: {
    flexDirection: 'row',
    gap: JournalSpacing.sm,
  },
  nudgeButton: {
    flex: 1,
    minHeight: 40,
    borderRadius: JournalRadius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nudgeText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  hint: {
    fontSize: 12,
    lineHeight: 16,
  },
  field: {
    gap: JournalSpacing.sm,
  },
  dateButton: {
    minHeight: 56,
    borderRadius: JournalRadius.md,
    borderWidth: 1,
    paddingHorizontal: JournalSpacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: JournalSpacing.md,
  },
  dateText: {
    fontSize: 16,
    lineHeight: 24,
  },
});
