// The browser and server use the same fictional domains.
export const firebaseConfig = {};
export const FUNCTIONS_REGION = 'local';
export const USE_EMULATORS = false;
export const SCHOOL_DOMAINS = ['students.example','staff.example'];
export function isSchoolEmail(value) {
  const email = String(value).toLowerCase();
  return SCHOOL_DOMAINS.some(domain=>email.endsWith('@'+domain));
}
