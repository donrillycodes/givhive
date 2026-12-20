// Match the website's signup strength policy (PasswordStrength.tsx).
export function calculatePasswordStrength(password: string): "Weak" | "Medium" | "Strong" {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score <= 1 ? "Weak" : score <= 3 ? "Medium" : "Strong";
}
