import { useSQLiteContext } from 'expo-sqlite';
import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  ErrorBanner,
  JournalCard,
  JournalScreen,
  LoadingView,
  LocalFooter,
  PrimaryButton,
  StatusBanner,
  TextField,
  useJournalColors,
} from '@/components/journal-ui';
import { JournalRadius, JournalSpacing } from '@/constants/journal';

type WorkoutExercise = {
  id: string;
  name: string;
  weight: number;
  reps: string;
  done: boolean;
};

type WorkoutDay = {
  code: string;
  focus: string;
  exercises: WorkoutExercise[];
};

type WorkoutHistory = {
  date: string;
  code: string;
  focus: string;
  count: number;
};

type WorkoutCycle = {
  currentDayIndex: number;
  days: WorkoutDay[];
  history: WorkoutHistory[];
};

type SettingRow = {
  key: string;
  value: string;
};

type DayFormMode = 'add' | 'edit';

const WORKOUT_CYCLE_KEY = 'workout_cycle_v1';
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function createDefaultCycle(): WorkoutCycle {
  return {
    currentDayIndex: 0,
    history: [
      { date: '14 dez', code: 'C', focus: 'Aeróbico', count: 2 },
      { date: '12 dez', code: 'B', focus: 'Pernas', count: 3 },
    ],
    days: [
      {
        code: 'A',
        focus: 'Braço',
        exercises: [
          { id: 'a1', name: 'Rosca Direta na Polia', weight: 22.5, reps: '3x12', done: false },
          { id: 'a2', name: 'Tríceps Corda', weight: 25, reps: '3x12', done: false },
          { id: 'a3', name: 'Elevação Lateral', weight: 10, reps: '3x15', done: false },
        ],
      },
      {
        code: 'B',
        focus: 'Pernas',
        exercises: [
          { id: 'b1', name: 'Leg Press 45°', weight: 120, reps: '4x10', done: false },
          { id: 'b2', name: 'Cadeira Extensora', weight: 45, reps: '3x12', done: false },
          { id: 'b3', name: 'Mesa Flexora', weight: 35, reps: '3x12', done: false },
        ],
      },
      {
        code: 'C',
        focus: 'Aeróbico',
        exercises: [
          { id: 'c1', name: 'Esteira Inclinada', weight: 0, reps: '30 min', done: false },
          { id: 'c2', name: 'Bicicleta Ergométrica', weight: 0, reps: '20 min', done: false },
        ],
      },
    ],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isExercise(value: unknown): value is WorkoutExercise {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.weight === 'number' &&
    Number.isFinite(value.weight) &&
    typeof value.reps === 'string' &&
    typeof value.done === 'boolean'
  );
}

function isDay(value: unknown): value is WorkoutDay {
  if (!isRecord(value)) return false;
  return (
    typeof value.code === 'string' &&
    typeof value.focus === 'string' &&
    Array.isArray(value.exercises) &&
    value.exercises.every(isExercise)
  );
}

function isHistory(value: unknown): value is WorkoutHistory {
  if (!isRecord(value)) return false;
  return (
    typeof value.date === 'string' &&
    typeof value.code === 'string' &&
    typeof value.focus === 'string' &&
    typeof value.count === 'number' &&
    Number.isFinite(value.count)
  );
}

function isWorkoutCycle(value: unknown): value is WorkoutCycle {
  if (!isRecord(value)) return false;
  if (
    typeof value.currentDayIndex !== 'number' ||
    !Number.isInteger(value.currentDayIndex) ||
    !Array.isArray(value.days) ||
    value.days.length === 0 ||
    !value.days.every(isDay) ||
    !Array.isArray(value.history) ||
    !value.history.every(isHistory)
  ) {
    return false;
  }
  return value.currentDayIndex >= 0 && value.currentDayIndex < value.days.length;
}

function getTodayShortPt() {
  const months = [
    'jan',
    'fev',
    'mar',
    'abr',
    'mai',
    'jun',
    'jul',
    'ago',
    'set',
    'out',
    'nov',
    'dez',
  ];
  const now = new Date();
  return `${now.getDate()} ${months[now.getMonth()]}`;
}

export default function WorkoutsScreen() {
  const db = useSQLiteContext();
  const colors = useJournalColors();
  const [cycle, setCycle] = useState<WorkoutCycle>(createDefaultCycle);
  const [viewingDayIndex, setViewingDayIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [advanceMessage, setAdvanceMessage] = useState('');

  const [dayFormMode, setDayFormMode] = useState<DayFormMode | null>(null);
  const [dayCode, setDayCode] = useState('');
  const [dayFocus, setDayFocus] = useState('');

  const [exerciseFormOpen, setExerciseFormOpen] = useState(false);
  const [exerciseName, setExerciseName] = useState('');
  const [exerciseWeight, setExerciseWeight] = useState('');
  const [exerciseReps, setExerciseReps] = useState('');

  const [editingExerciseIndex, setEditingExerciseIndex] = useState<number | null>(null);
  const [editWeight, setEditWeight] = useState('');
  const [editReps, setEditReps] = useState('');

  useEffect(() => {
    let active = true;

    async function loadCycle() {
      try {
        const rows = await db.getAllAsync<SettingRow>(
          'SELECT key, value FROM settings WHERE key = ?',
          WORKOUT_CYCLE_KEY
        );
        if (!active) return;

        if (rows.length === 0) {
          setCycle(createDefaultCycle());
          setViewingDayIndex(0);
          setError(null);
          return;
        }

        const parsed: unknown = JSON.parse(rows[0].value);
        if (!isWorkoutCycle(parsed)) {
          throw new Error('Os dados de treinos salvos estão inválidos.');
        }
        setCycle(parsed);
        setViewingDayIndex(parsed.currentDayIndex);
        setError(null);
      } catch (caught) {
        if (active) {
          setCycle(createDefaultCycle());
          setViewingDayIndex(0);
          setError(
            caught instanceof Error
              ? caught
              : new Error('Não foi possível carregar os treinos.')
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadCycle();
    return () => {
      active = false;
    };
  }, [db]);

  async function persistCycle(nextCycle: WorkoutCycle) {
    try {
      await db.runAsync(
        `INSERT INTO settings (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        WORKOUT_CYCLE_KEY,
        JSON.stringify(nextCycle)
      );
      setCycle(nextCycle);
      setError(null);
    } catch (caught) {
      const nextError =
        caught instanceof Error
          ? caught
          : new Error('Não foi possível salvar os treinos.');
      setError(nextError);
      throw nextError;
    }
  }

  function reportPersistenceError(caught: unknown) {
    setError(
      caught instanceof Error
        ? caught
        : new Error('Não foi possível salvar os treinos.')
    );
  }

  const currentDay = cycle.days[cycle.currentDayIndex] ?? cycle.days[0];
  const viewingDay = cycle.days[viewingDayIndex] ?? cycle.days[0];
  const isCurrentDay = viewingDayIndex === cycle.currentDayIndex;
  const nextLetter = LETTERS[cycle.days.length % LETTERS.length] ?? 'D';

  const history = useMemo(() => cycle.history.slice(0, 5), [cycle.history]);

  function openAddDay() {
    setDayFormMode('add');
    setDayCode(nextLetter);
    setDayFocus('');
  }

  function openEditDay() {
    setDayFormMode('edit');
    setDayCode(viewingDay.code);
    setDayFocus(viewingDay.focus);
  }

  function closeDayForm() {
    setDayFormMode(null);
  }

  function handleDaySubmit() {
    const code = dayCode.trim().toUpperCase();
    const focus = dayFocus.trim();

    if (!code || code.length > 4 || !focus || focus.length > 28) {
      setError(new Error('Informe uma identificação e um foco válidos.'));
      return;
    }

    const duplicate = cycle.days.some(
      (day, index) =>
        day.code.toUpperCase() === code &&
        (dayFormMode !== 'edit' || index !== viewingDayIndex)
    );
    if (duplicate) {
      setError(new Error('Já existe um dia com essa identificação.'));
      return;
    }

    const nextDays =
      dayFormMode === 'edit'
        ? cycle.days.map((day, index) =>
            index === viewingDayIndex ? { ...day, code, focus } : day
          )
        : [...cycle.days, { code, focus, exercises: [] }];
    const nextCycle = { ...cycle, days: nextDays };
    const targetIndex = dayFormMode === 'edit' ? viewingDayIndex : cycle.days.length;

    void persistCycle(nextCycle)
      .then(() => {
        setViewingDayIndex(targetIndex);
        closeDayForm();
        setEditingExerciseIndex(null);
      })
      .catch(reportPersistenceError);
  }

  function handleExerciseSubmit() {
    const name = exerciseName.trim();
    const reps = exerciseReps.trim();
    const weight = Number(exerciseWeight);

    if (!name || name.length > 40 || !reps || reps.length > 16) {
      setError(new Error('Informe o nome da máquina e as repetições.'));
      return;
    }
    if (!Number.isFinite(weight) || weight < 0 || weight > 400) {
      setError(new Error('Informe um peso válido entre 0 e 400 kg.'));
      return;
    }

    const nextDays = cycle.days.map((day, index) =>
      index === viewingDayIndex
        ? {
            ...day,
            exercises: [
              ...day.exercises,
              {
                id: `ex_${Date.now()}`,
                name,
                weight,
                reps,
                done: false,
              },
            ],
          }
        : day
    );

    void persistCycle({ ...cycle, days: nextDays })
      .then(() => {
        setExerciseName('');
        setExerciseWeight('');
        setExerciseReps('');
        setExerciseFormOpen(false);
      })
      .catch(reportPersistenceError);
  }

  function handleToggleExercise(exerciseIndex: number) {
    const nextDays = cycle.days.map((day, index) =>
      index === viewingDayIndex
        ? {
            ...day,
            exercises: day.exercises.map((exercise, itemIndex) =>
              itemIndex === exerciseIndex
                ? { ...exercise, done: !exercise.done }
                : exercise
            ),
          }
        : day
    );
    void persistCycle({ ...cycle, days: nextDays }).catch(reportPersistenceError);
  }

  function beginExerciseEdit(exerciseIndex: number) {
    const exercise = viewingDay.exercises[exerciseIndex];
    setEditingExerciseIndex(exerciseIndex);
    setEditWeight(String(exercise.weight));
    setEditReps(exercise.reps);
  }

  function handleExerciseEdit() {
    if (editingExerciseIndex === null) return;
    const weight = Number(editWeight);
    const reps = editReps.trim();
    if (!Number.isFinite(weight) || weight < 0 || weight > 400 || !reps) {
      setError(new Error('Informe um peso válido e as repetições.'));
      return;
    }

    const nextDays = cycle.days.map((day, index) =>
      index === viewingDayIndex
        ? {
            ...day,
            exercises: day.exercises.map((exercise, itemIndex) =>
              itemIndex === editingExerciseIndex
                ? { ...exercise, weight, reps }
                : exercise
            ),
          }
        : day
    );

    void persistCycle({ ...cycle, days: nextDays })
      .then(() => setEditingExerciseIndex(null))
      .catch(reportPersistenceError);
  }

  function handleDeleteExercise(exerciseIndex: number) {
    const exercise = viewingDay.exercises[exerciseIndex];
    Alert.alert(
      'Remover máquina?',
      `Remover ${exercise.name} deste dia?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => {
            const nextDays = cycle.days.map((day, index) =>
              index === viewingDayIndex
                ? {
                    ...day,
                    exercises: day.exercises.filter(
                      (_, itemIndex) => itemIndex !== exerciseIndex
                    ),
                  }
                : day
            );
            void persistCycle({ ...cycle, days: nextDays })
              .then(() => setEditingExerciseIndex(null))
              .catch(reportPersistenceError);
          },
        },
      ]
    );
  }

  function handleCompleteDay() {
    const finishedDay = currentDay;
    const nextDayIndex = (cycle.currentDayIndex + 1) % cycle.days.length;
    const nextDay = cycle.days[nextDayIndex];
    const nextCycle: WorkoutCycle = {
      ...cycle,
      currentDayIndex: nextDayIndex,
      history: [
        {
          date: getTodayShortPt(),
          code: finishedDay.code,
          focus: finishedDay.focus,
          count: finishedDay.exercises.length,
        },
        ...cycle.history,
      ],
      days: cycle.days.map((day, index) =>
        index === cycle.currentDayIndex
          ? {
              ...day,
              exercises: day.exercises.map((exercise) => ({
                ...exercise,
                done: false,
              })),
            }
          : day
      ),
    };

    void persistCycle(nextCycle)
      .then(() => {
        setViewingDayIndex(nextDayIndex);
        setEditingExerciseIndex(null);
        setAdvanceMessage(
          `Dia ${finishedDay.code} concluído! Próximo treino: Dia ${nextDay.code} · ${nextDay.focus}.`
        );
      })
      .catch(reportPersistenceError);
  }

  if (loading) {
    return (
      <JournalScreen>
        <LoadingView />
      </JournalScreen>
    );
  }

  return (
    <JournalScreen>
      <View style={styles.appHeader}>
        <Text style={[styles.appTitle, { color: colors.onSurface }]}>Treinos</Text>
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

      {error ? <ErrorBanner message={error.message} /> : null}

      <JournalCard style={styles.heroCard}>
        <View style={styles.cardHeader}>
          <Text style={[styles.label, { color: colors.onSurfaceVariant }]}>
            Treino da vez no ciclo
          </Text>
          <Text style={[styles.mono, { color: colors.onSurfaceVariant }]}>
            Dia {cycle.currentDayIndex + 1} de {cycle.days.length}
          </Text>
        </View>

        <View style={styles.cardHeader}>
          <Text style={[styles.cycleTitle, { color: colors.onSurface }]}>
            Dia {viewingDay.code} · {viewingDay.focus}
          </Text>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: isCurrentDay
                  ? colors.secondaryContainer
                  : colors.surfaceContainer,
              },
            ]}>
            <Text
              style={[
                styles.badgeText,
                {
                  color: isCurrentDay
                    ? colors.onSecondaryContainer
                    : colors.onSurfaceVariant,
                },
              ]}>
              {isCurrentDay ? 'Hoje' : 'Visualizando'}
            </Text>
          </View>
        </View>

        <View style={styles.dayPills}>
          {cycle.days.map((day, index) => {
            const selected = index === viewingDayIndex;
            const isToday = index === cycle.currentDayIndex;
            return (
              <Pressable
                key={`${day.code}-${index}`}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  setViewingDayIndex(index);
                  setEditingExerciseIndex(null);
                }}
                style={[
                  styles.dayPill,
                  {
                    backgroundColor: selected ? colors.primary : colors.surfaceLow,
                    borderColor: selected ? colors.primary : colors.outlineVariant,
                  },
                ]}>
                <Text
                  style={[
                    styles.dayPillText,
                    { color: selected ? colors.onPrimary : colors.onSurface },
                  ]}>
                  {day.code}
                  {isToday ? ' •' : ''}
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            accessibilityRole="button"
            onPress={openAddDay}
            style={[styles.addDayButton, { borderColor: colors.outlineVariant }]}>
            <SymbolView
              name={{ ios: 'plus', android: 'add', web: 'add' }}
              tintColor={colors.primary}
              size={16}
            />
            <Text style={[styles.smallActionText, { color: colors.primary }]}>
              Novo dia
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={openEditDay}
            style={[styles.addDayButton, { borderColor: colors.outlineVariant }]}>
            <SymbolView
              name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
              tintColor={colors.onSurfaceVariant}
              size={16}
            />
            <Text style={[styles.smallActionText, { color: colors.onSurfaceVariant }]}>
              Editar dia
            </Text>
          </Pressable>
        </View>

        {dayFormMode ? (
          <View style={[styles.formCard, { backgroundColor: colors.surfaceLow }]}>
            <View style={styles.formRow}>
              <TextField
                label="Dia"
                value={dayCode}
                onChangeText={setDayCode}
                maxLength={4}
                autoCapitalize="characters"
                containerStyle={{ width: 96 }}
              />
              <TextField
                label="Foco do dia"
                value={dayFocus}
                onChangeText={setDayFocus}
                maxLength={28}
                containerStyle={{ flex: 1 }}
              />
            </View>
            <View style={styles.formActions}>
              <Pressable
                accessibilityRole="button"
                onPress={closeDayForm}
                style={styles.secondaryButton}>
                <Text style={[styles.secondaryButtonText, { color: colors.onSurfaceVariant }]}>
                  Cancelar
                </Text>
              </Pressable>
              <PrimaryButton
                label={dayFormMode === 'edit' ? 'Salvar dia' : 'Criar dia'}
                onPress={handleDaySubmit}
              />
            </View>
          </View>
        ) : null}
      </JournalCard>

      {advanceMessage ? <StatusBanner message={advanceMessage} /> : null}

      <JournalCard>
        <View style={styles.cardHeader}>
          <Text style={[styles.sectionTitle, { color: colors.onSurface }]}>
            Equipamentos · Dia {viewingDay.code}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setExerciseFormOpen((open) => !open)}
            style={[styles.compactButton, { backgroundColor: colors.surfaceLow }]}>
            <SymbolView
              name={{ ios: 'plus', android: 'add', web: 'add' }}
              tintColor={colors.primary}
              size={16}
            />
            <Text style={[styles.smallActionText, { color: colors.primary }]}>
              Máquina
            </Text>
          </Pressable>
        </View>

        {exerciseFormOpen ? (
          <View style={[styles.formCard, { backgroundColor: colors.surfaceLow }]}>
            <TextField
              label="Nome da máquina"
              value={exerciseName}
              onChangeText={setExerciseName}
              maxLength={40}
              placeholder="Ex: Rosca Scott"
            />
            <View style={styles.formRow}>
              <TextField
                label="Peso (kg)"
                unit="kg"
                value={exerciseWeight}
                onChangeText={setExerciseWeight}
                keyboardType="decimal-pad"
                placeholder="20"
                containerStyle={{ flex: 1 }}
              />
              <TextField
                label="Repetições"
                value={exerciseReps}
                onChangeText={setExerciseReps}
                maxLength={16}
                placeholder="3x12"
                containerStyle={{ flex: 1 }}
              />
            </View>
            <View style={styles.formActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setExerciseFormOpen(false)}
                style={styles.secondaryButton}>
                <Text style={[styles.secondaryButtonText, { color: colors.onSurfaceVariant }]}>
                  Cancelar
                </Text>
              </Pressable>
              <PrimaryButton label="Salvar máquina" onPress={handleExerciseSubmit} />
            </View>
          </View>
        ) : null}

        {viewingDay.exercises.length === 0 ? (
          <Text style={[styles.emptyText, { color: colors.onSurfaceVariant }]}>
            Nenhuma máquina cadastrada neste dia.
          </Text>
        ) : (
          viewingDay.exercises.map((exercise, exerciseIndex) =>
            editingExerciseIndex === exerciseIndex ? (
              <View
                key={exercise.id}
                style={[styles.formCard, { backgroundColor: colors.surfaceLow }]}>
                <Text style={[styles.exerciseName, { color: colors.onSurface }]}>
                  {exercise.name}
                </Text>
                <View style={styles.formRow}>
                  <TextField
                    label="Peso (kg)"
                    unit="kg"
                    value={editWeight}
                    onChangeText={setEditWeight}
                    keyboardType="decimal-pad"
                    containerStyle={{ flex: 1 }}
                  />
                  <TextField
                    label="Repetições"
                    value={editReps}
                    onChangeText={setEditReps}
                    maxLength={16}
                    containerStyle={{ flex: 1 }}
                  />
                </View>
                <View style={styles.formActions}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setEditingExerciseIndex(null)}
                    style={styles.secondaryButton}>
                    <Text
                      style={[styles.secondaryButtonText, { color: colors.onSurfaceVariant }]}>
                      Cancelar
                    </Text>
                  </Pressable>
                  <PrimaryButton label="Salvar" onPress={handleExerciseEdit} />
                </View>
              </View>
            ) : (
              <View
                key={exercise.id}
                style={[
                  styles.exerciseRow,
                  {
                    backgroundColor: colors.surfaceLow,
                    borderColor: colors.outlineVariant,
                  },
                ]}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: exercise.done }}
                  onPress={() => handleToggleExercise(exerciseIndex)}
                  style={styles.exerciseToggle}>
                  <SymbolView
                    name={
                      exercise.done
                        ? {
                            ios: 'checkmark.circle.fill',
                            android: 'check_circle',
                            web: 'check_circle',
                          }
                        : {
                            ios: 'circle',
                            android: 'radio_button_unchecked',
                            web: 'radio_button_unchecked',
                          }
                    }
                    tintColor={exercise.done ? colors.success : colors.outline}
                    size={22}
                  />
                  <View style={styles.exerciseDetails}>
                    <Text
                      style={[
                        styles.exerciseName,
                        {
                          color: exercise.done
                            ? colors.onSurfaceVariant
                            : colors.onSurface,
                          textDecorationLine: exercise.done ? 'line-through' : 'none',
                        },
                      ]}>
                      {exercise.name}
                    </Text>
                    <Text style={[styles.exerciseMeta, { color: colors.onSurfaceVariant }]}>
                      {exercise.weight > 0 ? `${exercise.weight} kg · ` : ''}
                      {exercise.reps}
                    </Text>
                  </View>
                </Pressable>

                <View style={styles.exerciseActions}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Editar ${exercise.name}`}
                    onPress={() => beginExerciseEdit(exerciseIndex)}
                    style={styles.iconAction}>
                    <SymbolView
                      name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                      tintColor={colors.onSurfaceVariant}
                      size={18}
                    />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Remover ${exercise.name}`}
                    onPress={() => handleDeleteExercise(exerciseIndex)}
                    style={styles.iconAction}>
                    <SymbolView
                      name={{ ios: 'trash', android: 'delete', web: 'delete' }}
                      tintColor={colors.error}
                      size={18}
                    />
                  </Pressable>
                </View>
              </View>
            )
          )
        )}
      </JournalCard>

      <PrimaryButton
        label={`Concluir Dia ${currentDay.code} por hoje`}
        icon={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
        onPress={handleCompleteDay}
      />

      <View style={styles.historySection}>
        <View style={styles.cardHeader}>
          <Text style={[styles.sectionTitle, { color: colors.onSurface }]}>
            Treinos concluídos
          </Text>
          <Text style={[styles.smallText, { color: colors.onSurfaceVariant }]}>
            {cycle.history.length} {cycle.history.length === 1 ? 'treino' : 'treinos'}
          </Text>
        </View>

        {history.map((item, index) => (
          <View
            key={`${item.date}-${item.code}-${index}`}
            style={[
              styles.historyRow,
              {
                backgroundColor: colors.surface,
                borderColor: colors.outlineVariant,
              },
            ]}>
            <View style={styles.historyLeft}>
              <View style={[styles.historyBadge, { backgroundColor: colors.successContainer }]}>
                <Text
                  style={[styles.historyBadgeText, { color: colors.onSuccessContainer }]}>
                  {item.code}
                </Text>
              </View>
              <View>
                <Text style={[styles.historyTitle, { color: colors.onSurface }]}>
                  Dia {item.code} · {item.focus}
                </Text>
                <Text style={[styles.smallText, { color: colors.onSurfaceVariant }]}>
                  {item.count} {item.count === 1 ? 'equipamento' : 'equipamentos'}
                </Text>
              </View>
            </View>
            <Text style={[styles.smallText, { color: colors.onSurfaceVariant }]}>
              {item.date}
            </Text>
          </View>
        ))}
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
  mono: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  cycleTitle: {
    flexShrink: 1,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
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
  dayPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: JournalSpacing.sm,
  },
  dayPill: {
    minHeight: 32,
    borderRadius: JournalRadius.full,
    borderWidth: 1,
    paddingHorizontal: JournalSpacing.md,
    justifyContent: 'center',
  },
  dayPillText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  addDayButton: {
    minHeight: 32,
    borderRadius: JournalRadius.full,
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingHorizontal: JournalSpacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: JournalSpacing.xs,
  },
  compactButton: {
    minHeight: 32,
    borderRadius: JournalRadius.full,
    paddingHorizontal: JournalSpacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: JournalSpacing.xs,
  },
  smallActionText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  formCard: {
    borderRadius: JournalRadius.md,
    padding: JournalSpacing.md,
    gap: JournalSpacing.md,
  },
  formRow: {
    flexDirection: 'row',
    gap: JournalSpacing.sm,
  },
  formActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: JournalSpacing.sm,
  },
  secondaryButton: {
    minHeight: 44,
    borderRadius: JournalRadius.full,
    paddingHorizontal: JournalSpacing.lg,
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  emptyText: {
    borderRadius: JournalRadius.md,
    padding: JournalSpacing.lg,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
  },
  exerciseRow: {
    borderRadius: JournalRadius.md,
    borderWidth: 1,
    paddingHorizontal: JournalSpacing.md,
    paddingVertical: JournalSpacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: JournalSpacing.xs,
  },
  exerciseToggle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: JournalSpacing.md,
  },
  exerciseDetails: {
    flexShrink: 1,
  },
  exerciseName: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  exerciseMeta: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  exerciseActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: JournalSpacing.xs,
  },
  iconAction: {
    width: 36,
    height: 36,
    borderRadius: JournalRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historySection: {
    gap: JournalSpacing.md,
  },
  historyRow: {
    borderRadius: JournalRadius.md,
    borderWidth: 1,
    paddingHorizontal: JournalSpacing.lg,
    paddingVertical: JournalSpacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: JournalSpacing.md,
  },
  historyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: JournalSpacing.md,
  },
  historyBadge: {
    width: 36,
    height: 36,
    borderRadius: JournalRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyBadgeText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  historyTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  smallText: {
    fontSize: 12,
    lineHeight: 16,
  },
});
