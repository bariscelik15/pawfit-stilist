export enum ActionType {
  WEAR = 'wear',
  HOLD = 'hold',
  NEXT_TO = 'stand next to'
}

export interface AnimalPreset {
  id: string;
  name: string;
  emoji: string;
  description: string;
}

export interface GenerationResult {
  imageUrl: string | null;
  text: string | null;
}

export interface AppState {
  uploadedImage: string | null; // Base64
  mimeType: string;
  selectedAnimal: string | null;
  selectedAction: ActionType;
  isGenerating: boolean;
  result: GenerationResult | null;
  error: string | null;
}