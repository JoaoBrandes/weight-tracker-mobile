import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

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
import { getBmiCategory, kgToLbs, lbsToKg } from '@/utils/journal';

type System = 'metric' | 'imperial';

export default function BmiScreen() {
  const { loading } = useWeightJournal();

  if (loading) {
    return (
      <JournalScreen>
        <LoadingView />
      </JournalScreen>
    );
  }

  return <BmiForm />;
}

function BmiForm() {
  const { entries, heightCm, error, saveHeight } = useWeightJournal();
  const colors = useJournalColors();
  const latest = entries[entries.length - 1];
  const [system, setSystem] = useState<System>('metric');
  const [cm, setCm] = useState(String(Math.round(heightCm)));
  const totalInches = Math.round(heightCm / 2.54);
  const [feet, setFeet] = useState(String(Math.floor(totalInches / 12)));
  const [inches, setInches] = useState(String(totalInches % 12));
  const [weight, setWeight] = useState(latest?.weight.toFixed(1) ?? '79.0');
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);

  const result = useMemo(() => {
    const heightM =
      system === 'metric'
        ? Number(cm) / 100
        : (Number(feet) * 12 + Number(inches)) * 0.0254;
    const weightKg =
      system === 'metric' ? Number(weight) : lbsToKg(Number(weight));
    if (
      !Number.isFinite(heightM) ||
      !Number.isFinite(weightKg) ||
      heightM <= 0 ||
      weightKg <= 0
    ) {
      return null;
    }
    const bmi = weightKg / (heightM * heightM);
    const minKg = 18.5 * heightM * heightM;
    const maxKg = 24.9 * heightM * heightM;
    return { bmi, minKg, maxKg, category: getBmiCategory(bmi) };
  }, [cm, feet, inches, system, weight]);

  function handleSystemChange(nextSystem: string) {
    if (nextSystem === system) return;
    if (nextSystem === 'imperial') {
      const totalInches = Math.round(Number(cm) / 2.54);
      setFeet(String(Math.floor(totalInches / 12)));
      setInches(String(totalInches % 12));
      const currentWeight = Number(weight);
      if (Number.isFinite(currentWeight)) setWeight(kgToLbs(currentWeight).toFixed(1));
    } else {
      const totalCm = (Number(feet) * 12 + Number(inches)) * 2.54;
      setCm(String(Math.round(totalCm)));
      const currentWeight = Number(weight);
      if (Number.isFinite(currentWeight)) setWeight(lbsToKg(currentWeight).toFixed(1));
    }
    setSystem(nextSystem as System);
  }

  async function handleSave() {
    const height =
      system === 'metric'
        ? Number(cm)
        : (Number(feet) * 12 + Number(inches)) * 2.54;
    if (!Number.isFinite(height) || height < 90 || height > 250) {
      setSaveError(new Error('Informe uma altura válida.'));
      return;
    }
    try {
      setSaveError(null);
      await saveHeight(Math.round(height));
      setSaved(true);
    } catch (caught) {
      setSaveError(caught instanceof Error ? caught : new Error('Não foi possível salvar a altura.'));
    }
  }

  const displayError = saveError ?? error;
  const bmi = result?.bmi ?? 0;
  const marker = Math.max(
    0,
    Math.min(100, ((Math.max(15, Math.min(40, bmi)) - 15) / 25) * 100)
  );
  const category = result?.category ?? { label: '--', tone: 'neutral' as const };
  const healthyRange =
    result && system === 'metric'
      ? `${result.minKg.toFixed(1)} – ${result.maxKg.toFixed(1)} kg`
      : result
        ? `${(result.minKg / 0.453592).toFixed(1)} – ${(result.maxKg / 0.453592).toFixed(1)} lbs`
        : '--';

  return (
    <JournalScreen>
      <JournalHeader title="Calculadora de IMC" onBack={() => router.back()} />

      {displayError ? <ErrorBanner message={displayError.message} /> : null}

      <JournalCard>
        <View style={styles.cardHeader}>
          <Text style={[styles.label, { color: colors.onSurfaceVariant }]}>
            Seu Índice de Massa Corporal
          </Text>
          <View
            style={[
              styles.badge,
              {
                backgroundColor:
                  category.tone === 'success'
                    ? colors.successContainer
                    : category.tone === 'warning'
                      ? colors.secondaryContainer
                      : category.tone === 'error'
                        ? colors.errorContainer
                        : colors.surfaceContainer,
              },
            ]}>
            <Text
              style={[
                styles.badgeText,
                {
                  color:
                    category.tone === 'success'
                      ? colors.onSuccessContainer
                      : category.tone === 'warning'
                        ? colors.onSecondaryContainer
                        : category.tone === 'error'
                          ? colors.onErrorContainer
                          : colors.onSurfaceVariant,
                },
              ]}>
              {category.label}
            </Text>
          </View>
        </View>

        <View style={styles.bmiReadout}>
          <Text style={[styles.bmiValue, { color: colors.onSurface }]}>
            {result ? result.bmi.toFixed(1) : '--'}
          </Text>
          <Text style={[styles.unitText, { color: colors.onSurfaceVariant }]}>IMC</Text>
        </View>

        <View style={styles.spectrum}>
          <View style={styles.spectrumBar}>
            <View style={[styles.spectrumSegment, { flex: 22, backgroundColor: colors.primary }]} />
            <View style={[styles.spectrumSegment, { flex: 32, backgroundColor: colors.success }]} />
            <View style={[styles.spectrumSegment, { flex: 24, backgroundColor: colors.accent }]} />
            <View style={[styles.spectrumSegment, { flex: 22, backgroundColor: colors.error }]} />
          </View>
          <View style={styles.markerTrack}>
            <View
              style={[
                styles.marker,
                {
                  left: `${marker}%`,
                  backgroundColor: colors.onSurface,
                  borderColor: colors.surface,
                },
              ]}
            />
          </View>
          <View style={styles.scaleLabels}>
            {['15', '18.5', '25', '30', '40'].map((label) => (
              <Text key={label} style={[styles.scaleText, { color: colors.onSurfaceVariant }]}>
                {label}
              </Text>
            ))}
          </View>
        </View>

        <Text style={[styles.smallText, { color: colors.onSurfaceVariant }]}>
          Faixa saudável para sua altura: {healthyRange}
        </Text>
      </JournalCard>

      <JournalCard>
        <View style={styles.cardHeader}>
          <Text style={[styles.title, { color: colors.onSurface }]}>Medidas</Text>
          <SegmentedControl
            options={[
              { value: 'metric', label: 'cm / kg' },
              { value: 'imperial', label: 'ft / lbs' },
            ]}
            value={system}
            onChange={handleSystemChange}
          />
        </View>

        {system === 'metric' ? (
          <TextField
            label="Altura (cm)"
            unit="cm"
            value={cm}
            onChangeText={setCm}
            keyboardType="decimal-pad"
          />
        ) : (
          <View style={styles.imperialRow}>
            <TextField
              label="Altura (pés)"
              value={feet}
              onChangeText={setFeet}
              keyboardType="number-pad"
              containerStyle={{ flex: 1 }}
            />
            <TextField
              label="Altura (pol)"
              value={inches}
              onChangeText={setInches}
              keyboardType="number-pad"
              containerStyle={{ flex: 1 }}
            />
          </View>
        )}

        <TextField
          label={`Peso (${system === 'metric' ? 'kg' : 'lbs'})`}
          unit={system === 'metric' ? 'kg' : 'lbs'}
          value={weight}
          onChangeText={setWeight}
          keyboardType="decimal-pad"
        />
      </JournalCard>

      {saved ? (
        <StatusBanner message="Altura salva localmente para atualizações futuras do IMC." />
      ) : null}

      <PrimaryButton label="Salvar altura localmente" onPress={handleSave} disabled={saved} />
      <LocalFooter />
    </JournalScreen>
  );
}

const styles = StyleSheet.create({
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
  badge: {
    borderRadius: JournalRadius.full,
    paddingHorizontal: JournalSpacing.md,
    paddingVertical: JournalSpacing.xs,
  },
  badgeText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  bmiReadout: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: JournalSpacing.sm,
  },
  bmiValue: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '700',
  },
  unitText: {
    fontSize: 16,
    lineHeight: 24,
  },
  spectrum: {
    gap: JournalSpacing.xs,
  },
  spectrumBar: {
    height: 10,
    borderRadius: JournalRadius.full,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  spectrumSegment: {
    height: '100%',
  },
  markerTrack: {
    height: 12,
    position: 'relative',
  },
  marker: {
    position: 'absolute',
    top: 0,
    width: 12,
    height: 12,
    borderRadius: JournalRadius.full,
    borderWidth: 2,
    transform: [{ translateX: -6 }],
  },
  scaleLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scaleText: {
    fontSize: 10,
    lineHeight: 14,
  },
  smallText: {
    fontSize: 12,
    lineHeight: 16,
  },
  title: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  imperialRow: {
    flexDirection: 'row',
    gap: JournalSpacing.md,
  },
});
