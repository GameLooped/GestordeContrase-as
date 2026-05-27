import { PasswordFeatures, MLInferenceResult, SafetyClassification } from '../types';

/**
 * Extracts quantifiable security features from a password string.
 * (Fase 1: Ingeniería de Atributos)
 */
export function extractFeatures(password: string): PasswordFeatures {
  const length = password.length;
  
  const digitMatches = password.match(/[0-9]/g);
  const digits = digitMatches ? digitMatches.length : 0;
  
  // Custom set of common special characters
  const specialMatches = password.match(/[!@#$%^&*(),.?":{}|<>_+\-\[\]\\/;`~']/g);
  const specialChars = specialMatches ? specialMatches.length : 0;
  
  const upperMatches = password.match(/[A-Z]/g);
  const uppercase = upperMatches ? upperMatches.length : 0;

  const lowerMatches = password.match(/[a-z]/g);
  const lowercase = lowerMatches ? lowerMatches.length : 0;

  // Detección de patrones prohibidos secuenciales / comunes (RegEx)
  const sequentialPatterns = [
    /1234/i, /5678/i, /abcd/i, /qwerty/i, /asdf/i, /1111/i, /0000/i, /123/i,
    /password/i, /contrase/i, /admin/i, /user/i, /key/i
  ];
  
  const hasSequentialPattern = sequentialPatterns.some(pattern => pattern.test(password));

  // Cálculo de entropía de Shannon (bits)
  // R = tamaño del alfabeto de caracteres posibles
  let poolSize = 0;
  if (lowercase > 0) poolSize += 26;
  if (uppercase > 0) poolSize += 26;
  if (digits > 0) poolSize += 10;
  if (specialChars > 0) poolSize += 33; // ~33 standard keyboard symbols

  const entropy = length > 0 && poolSize > 0 
    ? parseFloat((length * Math.log2(poolSize)).toFixed(2)) 
    : 0;

  return {
    length,
    digits,
    specialChars,
    uppercase,
    lowercase,
    hasSequentialPattern,
    entropy
  };
}

/**
 * On-Device Machine Learning Classification Engine (Fase 2)
 * Mimics a Decision Boundary Classifier / Neural Layer Score that has been trained off-line on password security levels.
 * Consumes the extracted numerical properties to classify the password security into Débil, Media, or Segura.
 */
export function classifyPassword(password: string): MLInferenceResult {
  if (!password) {
    return {
      classification: 'Débil',
      confidence: 1.0,
      score: 0,
      feedback: ['Por favor, ingresa una contraseña para comenzar el análisis.']
    };
  }

  const features = extractFeatures(password);
  
  // Let's implement an evaluation tree using mathematical weights (mimicking an on-device AI perceptron / decision tree).
  // Feature scores:
  // 1. Length weight (up to 35 points): length >= 12 gets full 35, length >= 8 gets 20, < 6 gets 0.
  let scoreLength = Math.min(35, features.length * 3);
  if (features.length < 6) scoreLength = scoreLength * 0.5;

  // 2. Diversity weight (up to 25 points):
  const typesCount = (features.lowercase > 0 ? 1 : 0) + 
                     (features.uppercase > 0 ? 1 : 0) + 
                     (features.digits > 0 ? 1 : 0) + 
                     (features.specialChars > 0 ? 1 : 0);
  const scoreDiversity = typesCount * 6.25; // 4 types = 25 points

  // 3. Entropy weight (up to 30 points):
  // Entropy >= 60 bits is generally considered superb for basic users (30 points).
  // Entropy >= 40 bits is moderate (15-20 points).
  let scoreEntropy = Math.min(30, (features.entropy / 60) * 30);

  // 4. Pattern penalties:
  let penalty = 0;
  if (features.hasSequentialPattern) {
    penalty += 25; // Massive deduction for sequential patterns
  }
  
  // Common short lengths penalty
  if (features.length < 6) {
    penalty += 20;
  }

  // Calculate composite numerical score (0 to 100)
  let rawScore = (scoreLength + scoreDiversity + scoreEntropy) - penalty;
  let finalScore = Math.max(0, Math.min(100, Math.round(rawScore)));

  // ML-style classification categories & boundaries
  let classification: SafetyClassification = 'Débil';
  let feedback: string[] = [];

  // We determine classification based on decision tree boundaries:
  // - If sequential pattern or length < 6 -> Auto Weak (Débil)
  // - Else if score >= 75 and entropy >= 50 and length >= 10 -> Safe (Segura)
  // - Else if score >= 40 and length >= 7 -> Medium (Media)
  // - Else -> Weak (Débil)
  
  if (features.length < 6) {
    classification = 'Débil';
    feedback.push('La contraseña es demasiado corta. Se recomiendan al menos 8 o 12 caracteres.');
  } else if (features.hasSequentialPattern) {
    classification = 'Débil';
    feedback.push('Se detectó un patrón común o secuencial (ej: abc, 123, qwerty). Elude patrones secuenciales.');
  } else if (features.entropy < 28) {
    classification = 'Débil';
    feedback.push('La diversidad de caracteres es muy baja, lo que facilita los ataques de fuerza bruta.');
  } else if (finalScore >= 75 && features.length >= 10 && features.specialChars > 0 && features.uppercase > 0) {
    classification = 'Segura';
    feedback.push('¡Excelente! Cumple con alta entropía, longitud y diversidad de caracteres.');
  } else if (finalScore >= 45 && features.length >= 8) {
    classification = 'Media';
    
    // Provide diagnostic advice (Fase 3 feedback)
    if (features.specialChars === 0) {
      feedback.push('Tiene buena longitud, pero carece de caracteres especiales (ej: @, $, #) que aumenten la complejidad.');
    }
    if (features.uppercase === 0) {
      feedback.push('Agrega letras MAYÚSCULAS para crear mayor aleatoriedad.');
    }
    if (features.digits === 0) {
      feedback.push('Incorpora números para fortalecer la estructura.');
    }
    if (feedback.length === 0) {
      feedback.push('Es una contraseña moderada, pero incrementando la longitud será aún más segura.');
    }
  } else {
    classification = 'Débil';
    if (features.length < 8) {
      feedback.push('La longitud es menor a 8 caracteres, haciéndola vulnerable ante hackeos rápidos.');
    }
    if (typesCount < 2) {
      feedback.push('Utiliza una mezcla de mayúsculas, minúsculas, números y caracteres especiales.');
    }
  }

  // Artificial confidence calculation based on boundary separation
  // The further from decision thresholds, the higher our certainty/confidence.
  let confidence = 0.7;
  if (finalScore < 20 || finalScore > 90) {
    confidence = 0.98;
  } else if (finalScore > 50 && finalScore < 70) {
    confidence = 0.82;
  } else {
    confidence = 0.88;
  }

  return {
    classification,
    confidence,
    score: finalScore,
    feedback
  };
}

/**
 * Generate a highly secure password cryptographically (crypto.getRandomValues).
 * (Fase 3: Sección Complementaria - Generador Local)
 */
export function generateSecurePassword(length: number = 16): string {
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const digits = '0123456789';
  const special = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  
  const allChars = lowercase + uppercase + digits + special;
  
  // Guarantee at least one of each class is present
  const result: string[] = [
    lowercase[getRandomByte() % lowercase.length],
    uppercase[getRandomByte() % uppercase.length],
    digits[getRandomByte() % digits.length],
    special[getRandomByte() % special.length]
  ];
  
  // Fill the rest randomly
  for (let i = 4; i < length; i++) {
    result.push(allChars[getRandomByte() % allChars.length]);
  }
  
  // Shuffle the result array cryptographically
  for (let i = result.length - 1; i > 0; i--) {
    const j = getRandomByte() % (i + 1);
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  
  return result.join('');
}

function getRandomByte(): number {
  const array = new Uint8Array(1);
  window.crypto.getRandomValues(array);
  return array[0];
}
