import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type FocusSession = {
  id: string;
  durationMinutes: number;
  completedAt: string;
  pointsEarned: number;
};

export type AppState = {
  points: number;
  focusSessions: FocusSession[];
  dailyScreenTimeGoalHours: number;
};

type AppContextType = {
  state: AppState;
  addPoints: (points: number) => void;
  recordSession: (duration: number, points: number) => void;
  setDailyGoal: (hours: number) => void;
  usePoints: (points: number) => boolean;
};

const defaultState: AppState = {
  points: 0,
  focusSessions: [],
  dailyScreenTimeGoalHours: 4,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadState() {
      try {
        const storedState = await AsyncStorage.getItem('@bepresent_state');
        if (storedState) {
          setState({ ...defaultState, ...JSON.parse(storedState) });
        }
      } catch (e) {
        console.error('Failed to load state', e);
      } finally {
        setIsLoaded(true);
      }
    }
    loadState();
  }, []);

  useEffect(() => {
    if (isLoaded) {
      AsyncStorage.setItem('@bepresent_state', JSON.stringify(state)).catch((e) =>
        console.error('Failed to save state', e)
      );
    }
  }, [state, isLoaded]);

  const addPoints = (points: number) => {
    setState((prev) => ({ ...prev, points: prev.points + points }));
  };

  const usePoints = (points: number) => {
    if (state.points >= points) {
      setState((prev) => ({ ...prev, points: prev.points - points }));
      return true;
    }
    return false;
  };

  const recordSession = (duration: number, points: number) => {
    const newSession: FocusSession = {
      id: Date.now().toString(),
      durationMinutes: duration,
      completedAt: new Date().toISOString(),
      pointsEarned: points,
    };
    setState((prev) => ({
      ...prev,
      focusSessions: [newSession, ...prev.focusSessions],
      points: prev.points + points,
    }));
  };

  const setDailyGoal = (hours: number) => {
    setState((prev) => ({ ...prev, dailyScreenTimeGoalHours: hours }));
  };

  if (!isLoaded) {
    return null; // Or a loading spinner
  }

  return (
    <AppContext.Provider
      value={{ state, addPoints, recordSession, setDailyGoal, usePoints }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
