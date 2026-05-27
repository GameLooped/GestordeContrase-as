export interface PasswordFeatures {
  length: number;
  digits: number;
  specialChars: number;
  uppercase: number;
  lowercase: number;
  hasSequentialPattern: boolean; // e.g. "1234", "qwerty", "abcd", etc.
  entropy: number;
}

export type SafetyClassification = 'Débil' | 'Media' | 'Segura';

export interface MLInferenceResult {
  classification: SafetyClassification;
  confidence: number; // probability between 0 and 1
  score: number; // numerical score between 0 and 100
  feedback: string[];
}
