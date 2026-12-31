/* ==========================================================
   AUTH SERVICE — register, login, switch accounts, logout
   ⚠️ Learning project: passwords are kept as plain text in
   memory. Real email services never do this.
   ========================================================== */
import { load, save, update } from '../core/store.js';
import { uid, colorFor } from '../core/utils.js';
import { seedWelcome } from './mail.js';

export const DOMAIN = 'devoriamail.com';

/** "sara" → "sara@devoriamail.com" ; full addresses stay the same. */
export function toAddress(value = '') {
  const v = String(value).trim().toLowerCase();
  return v.includes('@') ? v : `${v}@${DOMAIN}`;
}

export const allUsers = () => load('users');
export const findUser = (email) => allUsers().find((u) => u.email === String(email || '').trim().toLowerCase());

export function currentUser() {
  const email = load('session');
  return email ? findUser(email) : null;
}

export function deviceAccounts() {
  return load('accounts').map(findUser).filter(Boolean);
}

function rememberAccount(email) {
  update('accounts', (list) => { if (!list.includes(email)) list.push(email); });
}

export function register({ name = '', username = '', password = '', confirm = '' }) {
  name = name.trim().replace(/\s+/g, ' ');
  username = username.trim().toLowerCase();

  if (name.length < 2) throw new Error('Please enter your full name.');
  if (!/^[a-z0-9._]{3,20}$/.test(username)) throw new Error('Username must be 3–20 characters: letters, numbers, dots or underscores.');
  if (password.length < 6) throw new Error('Password must be at least 6 characters.');
  if (password !== confirm) throw new Error('Passwords do not match.');

  const email = `${username}@${DOMAIN}`;
  if (findUser(email)) throw new Error(`${email} is already taken.`);

  const user = { id: uid('u_'), name, email, password, color: colorFor(email), plan: 'free', createdAt: new Date().toISOString() };
  update('users', (users) => { users.push(user); });
  rememberAccount(email);
  save('session', email);
  seedWelcome(user);
  return user;
}

export function login(identifier = '', password = '') {
  const user = findUser(toAddress(identifier));
  if (!user || user.password !== password) throw new Error('Wrong email or password.');
  rememberAccount(user.email);
  save('session', user.email);
  return user;
}

export function switchTo(email) {
  if (load('accounts').includes(email)) save('session', email);
}

/** Change fields of the signed-in user (e.g. plan). */
export function updateMe(patch) {
  const email = load('session');
  update('users', (users) => {
    const user = users.find((u) => u.email === email);
    if (user) Object.assign(user, patch);
  });
}

/** Sign out the current account; continue with the next one on this device. */
export function logout() {
  const current = load('session');
  const rest = update('accounts', (list) => list.filter((e) => e !== current));
  save('session', rest[0] || null);
  return rest[0] || null;
}
