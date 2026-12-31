/* ==========================================================
   SEED — turns data/data.js into the in-memory database (store.js).
   Runs once when the page opens.
   ========================================================== */
import { db } from './store.js';
import { uid, colorFor } from './utils.js';
import { DOMAIN } from '../services/auth.js';
import { importEmail, seedWelcome } from '../services/mail.js';
import { PEOPLE, LABELS, MESSAGES, DRAFT, SCHEDULED, START, DEMO_PASSWORD, ago } from '../../data/data.js';

const at = (username) => `${username}@${DOMAIN}`;

export function seed() {
  // 1) users
  db.users = PEOPLE.map((p, i) => ({
    id: uid('u_'),
    name: p.name,
    email: at(p.username),
    password: DEMO_PASSWORD,
    color: colorFor(at(p.username)),
    plan: START.plans[p.username] || 'free',
    createdAt: ago(40 - i * 3),
  }));
  db.session = at(START.signedIn);
  db.accounts = START.onThisDevice.map(at);

  // 2) everyone gets a welcome email (already read)
  db.users.forEach((user) => {
    const email = seedWelcome(user);
    email.date = user.createdAt; // welcome arrived when they joined
    db.boxes[user.email][email.id].read = true;
  });

  // 3) Sara's labels
  const sara = at(START.signedIn);
  const labelIds = {};
  db.labels[sara] = LABELS.map((l) => {
    const label = { id: uid('l_'), name: l.name, color: l.color };
    labelIds[l.key] = label.id;
    return label;
  });

  // 4) conversations
  MESSAGES.forEach(([from, to, subject, body, date, state = {}]) => {
    const { labels = [], ...rest } = state;
    importEmail(
      { from: at(from), to: [].concat(to).map(at), subject, body, date },
      { [sara]: { ...rest, labels: labels.map((key) => labelIds[key]) } },
    );
  });

  // 5) one draft
  db.drafts[sara] = [{
    id: uid('d_'), to: DRAFT.to.map(at), subject: DRAFT.subject, body: DRAFT.body,
    replyTo: null, updatedAt: ago(0, 7, 50),
  }];

  // 6) one scheduled email
  const when = new Date(Date.now() + SCHEDULED.inHours * 3600e3);
  when.setMinutes(0, 0, 0);
  const id = uid('m_');
  db.emails.push({
    id, from: sara, to: SCHEDULED.to.map(at), subject: SCHEDULED.subject, body: SCHEDULED.body,
    date: when.toISOString(), sendAt: when.toISOString(), replyTo: null, status: 'scheduled',
  });
  db.boxes[sara][id] = { folder: 'scheduled', read: true, starred: false, labels: [], note: '' };
}
