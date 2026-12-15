import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from 'react';

export type WeightEntry = {
  date: string;
  weight: number;
  note: string;
};

type SettingRow = {
  key: string;
  value: string;
};

type EntryRow = {
  date: string;
  weight: number;
  note: string;
};

type WeightJournalContextValue = {
  entries: WeightEntry[];
  goalWeight: number;
  heightCm: number;
  loading: boolean;
  error: Error | null;
  saveEntry: (entry: WeightEntry) => Promise<void>;
  deleteEntry: (date: string) => Promise<void>;
  saveGoal: (weight: number) => Promise<void>;
  saveHeight: (heightCm: number) => Promise<void>;
};

const WeightJournalContext = createContext<WeightJournalContextValue | null>(null);

export async function migrateDbIfNeeded(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = 'wal';
    CREATE TABLE IF NOT EXISTS entries (
      date TEXT PRIMARY KEY NOT NULL,
      weight REAL NOT NULL,
      note TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);

  await db.runAsync(
    "INSERT OR IGNORE INTO settings (key, value) VALUES ('goal_weight_kg', '75')"
  );
  await db.runAsync(
    "INSERT OR IGNORE INTO settings (key, value) VALUES ('height_cm', '180')"
  );
}

export function WeightJournalProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const [entries, setEntries] = useState<WeightEntry[]>([]);
  const [goalWeight, setGoalWeight] = useState(75);
  const [heightCm, setHeightCm] = useState(180);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [entryRows, settingRows] = await Promise.all([
          db.getAllAsync<EntryRow>(
            'SELECT date, weight, note FROM entries ORDER BY date ASC'
          ),
          db.getAllAsync<SettingRow>('SELECT key, value FROM settings'),
        ]);

        if (!active) return;

        const settings = new Map(settingRows.map((setting) => [setting.key, setting.value]));
        const goal = Number(settings.get('goal_weight_kg'));
        const height = Number(settings.get('height_cm'));

        setEntries(entryRows);
        setGoalWeight(Number.isFinite(goal) && goal > 25 ? goal : 75);
        setHeightCm(Number.isFinite(height) && height > 80 ? height : 180);
        setError(null);
      } catch (caught) {
        if (active) {
          setError(caught instanceof Error ? caught : new Error('Não foi possível carregar os dados.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [db]);

  async function saveEntry(entry: WeightEntry) {
    try {
      setError(null);
      await db.runAsync(
        `INSERT INTO entries (date, weight, note) VALUES (?, ?, ?)
         ON CONFLICT(date) DO UPDATE SET weight = excluded.weight, note = excluded.note`,
        entry.date,
        entry.weight,
        entry.note
      );
      setEntries((current) =>
        [...current.filter((item) => item.date !== entry.date), entry].sort((a, b) =>
          a.date.localeCompare(b.date)
        )
      );
    } catch (caught) {
      const nextError =
        caught instanceof Error ? caught : new Error('Não foi possível salvar o peso.');
      setError(nextError);
      throw nextError;
    }
  }

  async function deleteEntry(date: string) {
    try {
      setError(null);
      await db.runAsync('DELETE FROM entries WHERE date = ?', date);
      setEntries((current) => current.filter((item) => item.date !== date));
    } catch (caught) {
      const nextError =
        caught instanceof Error ? caught : new Error('Não foi possível remover o registro.');
      setError(nextError);
      throw nextError;
    }
  }

  async function saveGoal(weight: number) {
    try {
      setError(null);
      await db.runAsync(
        `INSERT INTO settings (key, value) VALUES ('goal_weight_kg', ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        String(weight)
      );
      setGoalWeight(weight);
    } catch (caught) {
      const nextError =
        caught instanceof Error ? caught : new Error('Não foi possível salvar a meta.');
      setError(nextError);
      throw nextError;
    }
  }

  async function saveHeight(height: number) {
    try {
      setError(null);
      await db.runAsync(
        `INSERT INTO settings (key, value) VALUES ('height_cm', ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        String(height)
      );
      setHeightCm(height);
    } catch (caught) {
      const nextError =
        caught instanceof Error ? caught : new Error('Não foi possível salvar a altura.');
      setError(nextError);
      throw nextError;
    }
  }

  const value = {
    entries,
    goalWeight,
    heightCm,
    loading,
    error,
    saveEntry,
    deleteEntry,
    saveGoal,
    saveHeight,
  };

  return <WeightJournalContext.Provider value={value}>{children}</WeightJournalContext.Provider>;
}

export function useWeightJournal() {
  const value = useContext(WeightJournalContext);
  if (!value) {
    throw new Error('useWeightJournal deve ser usado dentro de WeightJournalProvider.');
  }
  return value;
}
