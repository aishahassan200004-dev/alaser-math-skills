export type Attempt = { student: string; skill: string; correct: boolean; date: string };
const key = 'alaser-demo-attempts-v1';
export function readAttempts(): Attempt[] { try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; } }
export function recordAttempt(skill: string, correct: boolean) {
  try { const rows = readAttempts(); rows.push({student: 'متعلم تجريبي', skill, correct, date: new Date().toISOString()}); localStorage.setItem(key, JSON.stringify(rows)); window.dispatchEvent(new Event('demo-results')); } catch { /* preview storage unavailable */ }
}
