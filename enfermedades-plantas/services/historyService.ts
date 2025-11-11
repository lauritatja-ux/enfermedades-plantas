import { HistoryEntry } from '../types';

const HISTORY_KEY = 'plant_diagnosis_history';

export function getHistory(): HistoryEntry[] {
  try {
    const historyJson = localStorage.getItem(HISTORY_KEY);
    return historyJson ? JSON.parse(historyJson) : [];
  } catch (error) {
    console.error("Error retrieving history from localStorage:", error);
    return [];
  }
}

export function saveToHistory(entry: HistoryEntry): HistoryEntry[] {
  const history = getHistory();
  // Limita el historial a 50 entradas para evitar exceder el límite de localStorage
  const newHistory = [entry, ...history].slice(0, 50);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
    return newHistory;
  } catch (error) {
    console.error("Error saving to history in localStorage:", error);
    return history;
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error("Error clearing history from localStorage:", error);
  }
}
