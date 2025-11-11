// FIX: Removed circular self-import of PlantType. This file defines PlantType, so it should not import it.
export enum PlantType {
  Maiz = 'maíz',
  Mani = 'maní',
}

export interface DiagnosisResponse {
  enfermedad: string;
  diagnostico: string;
  tratamiento: string[];
}

export interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  id: number;
}

export interface HistoryEntry {
  id: string;
  date: string;
  image: string;
  plantType: PlantType;
  diagnosis: DiagnosisResponse;
}