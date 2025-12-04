/**
 * Generates a random secure password
 * @param length - Length of the password (default: 12)
 * @returns Generated password string
 */
export function generatePassword(length: number = 12): string {
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  
  const allChars = lowercase + uppercase + numbers + symbols;
  
  // Ensure password has at least one of each type
  let password = '';
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += symbols[Math.floor(Math.random() * symbols.length)];
  
  // Fill the rest randomly
  for (let i = password.length; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }
  
  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
}

/**
 * Checks password strength and returns strength level and feedback
 * @param password - Password to check
 * @returns Object with strength level and feedback message
 */
export function checkPasswordStrength(password: string): {
  strength: 'weak' | 'medium' | 'strong';
  score: number;
  feedback: string;
} {
  if (!password) {
    return { strength: 'weak', score: 0, feedback: '' };
  }

  let score = 0;
  const feedback: string[] = [];

  // Length check
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;

  // Character variety checks
  if (/[a-z]/.test(password)) score += 1; // lowercase
  if (/[A-Z]/.test(password)) score += 1; // uppercase
  if (/[0-9]/.test(password)) score += 1; // numbers
  if (/[^a-zA-Z0-9]/.test(password)) score += 1; // special characters

  // Additional checks
  if (password.length >= 8 && /[a-z]/.test(password) && /[A-Z]/.test(password)) {
    score += 1;
  }
  if (password.length >= 12 && /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password)) {
    score += 1;
  }

  // Determine strength level
  let strength: 'weak' | 'medium' | 'strong';
  let feedbackMessage: string;

  if (score <= 3) {
    strength = 'weak';
    feedbackMessage = 'Weak password';
    if (password.length < 8) feedback.push('Use at least 8 characters');
    if (!/[a-z]/.test(password)) feedback.push('Add lowercase letters');
    if (!/[A-Z]/.test(password)) feedback.push('Add uppercase letters');
    if (!/[0-9]/.test(password)) feedback.push('Add numbers');
    if (!/[^a-zA-Z0-9]/.test(password)) feedback.push('Add special characters');
  } else if (score <= 5) {
    strength = 'medium';
    feedbackMessage = 'Medium password';
    if (password.length < 12) feedback.push('Use at least 12 characters for better security');
    if (!/[^a-zA-Z0-9]/.test(password)) feedback.push('Add special characters');
  } else {
    strength = 'strong';
    feedbackMessage = 'Strong password';
  }

  return {
    strength,
    score,
    feedback: feedback.length > 0 ? feedback.join(', ') : feedbackMessage,
  };
}

