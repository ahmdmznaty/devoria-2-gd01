/* ==========================================================
   DATA — the starting data of DevoriaMail (plain JS variables).
   Everything you see when the app opens comes from here.
   Edit it freely: refresh the page and the app starts from it again.

   All demo passwords: 123456
   ========================================================== */

export const DEMO_PASSWORD = '123456';

/** Who is signed in when the app opens, and who else is on this device. */
export const START = {
  signedIn: 'sara',
  onThisDevice: ['sara', 'omar', 'mona'],
  plans: { sara: 'plus', karim: 'pro' },
};

export const PEOPLE = [
  { name: 'Sara Adel', username: 'sara' },
  { name: 'Omar Khaled', username: 'omar' },
  { name: 'Mona Hassan', username: 'mona' },
  { name: 'Youssef Tarek', username: 'youssef' },
  { name: 'Karim Nabil', username: 'karim' },
];

export const LABELS = [
  { key: 'team', name: 'Team', color: '#2E6BF0' },
  { key: 'urgent', name: 'Urgent', color: '#E5484D' },
  { key: 'design', name: 'Design', color: '#6B3DF2' },
  { key: 'personal', name: 'Personal', color: '#12A877' },
];

export const TEAM = ['sara', 'omar', 'mona', 'youssef'];

/** daysAgo, hour → ISO date */
export function ago(days, hour = 10, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  if (d > new Date()) d.setTime(Date.now() - 20 * 60e3);
  return d.toISOString();
}

/* [from, to(s), subject, body, date, Sara's state: read · starred · labels · note] */
export const MESSAGES = [
  ['karim', TEAM, 'Welcome to Project 2: DevoriaMail 🚀', `Hello team,

This sprint we build **DevoriaMail** — a real email service, from scratch.

## What we expect
- Clean, organised code (one module per person)
- Daily commits on **GitHub**
- Tasks tracked in **ClickUp**

> Remember: we are not in a course. You are engineers on a real team.

See you on Saturday,
**Karim**`, ago(13, 9), { read: true, starred: true, labels: ['team'] }],

  ['omar', ['sara'], 'Inbox page — first version', `Hi Sara,

I pushed the first version of the inbox list. Can you check the unread style?

Thanks,
Omar`, ago(12, 11, 20), { read: true }],

  ['mona', TEAM, 'Design tokens are ready 🎨', `Hello team,

The colors, radius and shadows are now in \`tokens.css\`.

1. Use the **variables**, never hard-coded colors
2. Buttons use \`.btn\` and \`.btn--primary\`
3. Cards use \`--r-lg\`

Regards,
Mona`, ago(11, 14), { read: true, labels: ['design'] }],

  ['youssef', ['sara'], 'Can you review my compose PR?', `Hey Sara,

My compose window is ready for review: [PR #12](https://github.com).
I added **Ctrl + Enter** to send. Let me know what you think!

Youssef`, ago(10, 16, 5), { read: true }],

  ['karim', ['sara'], 'Your weekly review', `Hi Sara,

Great progress this week.

## What went well
- Your inbox list is clean and fast
- Good commit messages

## To improve
- Handle **empty states** in every list
- Test on a small phone screen

Keep going,
Karim`, ago(9, 18), { read: true, starred: true, note: 'Ask Karim about pagination edge cases on Saturday.' }],

  ['mona', ['sara'], 'Color palette for labels', `Hi Sara,

What do you think about these label colors?

- Blue for **Team**
- Red for **Urgent**
- Purple for **Design**

Mona`, ago(8, 12, 40), { read: true, labels: ['design'] }],

  ['omar', ['sara'], 'Bug: unread count doesn’t update', `Hi Sara,

When I open an email, the **unread badge** in the sidebar stays the same until I refresh.

Steps:
1. Open any unread email
2. Look at the Inbox badge

Can you take a look today?

Omar`, ago(7, 10, 15), { read: true, labels: ['urgent'] }],

  ['karim', TEAM, 'Sprint 2 planning — Saturday 5 PM', `Team,

Sprint 2 planning is on **Saturday at 5 PM**.

Please bring:
- What you finished
- What blocked you
- Your estimate for the next tasks

Karim`, ago(6, 9, 30), { read: true, labels: ['team'] }],

  ['youssef', ['sara'], 'Markdown cheatsheet', `Hi Sara,

Here is the Markdown we support in emails:

\`\`\`
**bold**   _italic_   ~~strike~~
- bullet list
1. numbered list
> quote
[link text](https://example.com)
\`\`\`

Youssef`, ago(6, 15), { read: true }],

  ['mona', ['sara'], 'Lunch on Thursday? 🍕', `Hey Sara!

A few of us are going for pizza after the meeting on Thursday. Want to join?

Mona`, ago(5, 13), { read: true, labels: ['personal'] }],

  ['karim', ['sara'], 'Great job on the reader view 👏', `Sara,

The reader view looks **really professional**. The sender card and the spacing are exactly right.

Karim`, ago(5, 19), { read: true, starred: true }],

  ['omar', ['sara'], 'Idea: search operators', `Hi Sara,

What if search supported operators like real email services?

- \`from:mona\`
- \`label:design\`
- \`is:unread\`

Omar`, ago(4, 11), { read: true }],

  ['youssef', ['sara', 'omar'], 'Pagination: 15 per page?', `Hi both,

I suggest **15 emails per page**. More than that and the list feels heavy on phones.

Youssef`, ago(4, 17), { read: true }],

  ['karim', TEAM, 'Reminder: push before the meeting', `Team,

Please push your work to **GitHub** before Saturday's meeting. No push, no demo.

Karim`, ago(3, 10), { read: true, labels: ['team', 'urgent'] }],

  ['mona', ['sara'], 'Empty states illustrations', `Hi Sara,

I designed icons for the empty states (inbox, drafts, search). I'll share the files tonight.

Mona`, ago(3, 15, 30), { read: true, labels: ['design'] }],

  ['omar', ['sara'], 'Pair on drafts tomorrow?', `Hey Sara,

Do you have 30 minutes tomorrow to pair on the **drafts** feature? I'm stuck on saving when the popup closes.

Omar`, ago(2, 12), { read: false }],

  ['youssef', ['sara'], 'Storage meter math', `Hi Sara,

Quick question: should **Trash** count in the storage meter? I think yes — like real email services.

Youssef`, ago(2, 18, 10), { read: false, note: 'Yes — Trash counts. Reply after the meeting.' }],

  ['karim', ['sara'], 'Feedback on your email writing ✍️', `Hi Sara,

Your emails are getting better! Three tips:

1. **Subject**: say what the email is about in a few words
2. **Body**: one main idea, short paragraphs
3. **Closing**: thank the reader and sign your name

> Clear emails save everyone's time.

Karim`, ago(1, 9, 45), { read: false, starred: true }],

  ['mona', ['sara'], 'Dark mode — later?', `Hi Sara,

Should we plan **dark mode** for the next sprint? Most of the tokens are ready for it.

Mona`, ago(1, 16), { read: false, labels: ['design'] }],

  ['omar', ['sara'], 'Quick favor', `Sara, can you send me the link to the deployed version? I want to test it on my phone.

Thanks!`, ago(0, 9, 10), { read: false }],

  ['karim', TEAM, 'Demo day checklist ✅', `Team,

Before demo day, make sure that:

- Register and login work
- Sending and receiving work between two accounts
- Search, labels and drafts work
- The app looks good on a phone

Good luck!
Karim`, ago(0, 8, 30), { read: false, labels: ['team'] }],

  // Sent by Sara
  ['sara', ['omar'], 'Re: Inbox page — first version', `Hi Omar,

Looks great! Please make unread emails **bold** and add a small blue dot.

Sara`, ago(12, 13), {}],
  ['sara', ['youssef'], 'Re: Can you review my compose PR?', `Hi Youssef,

Reviewed ✅ — two small comments on the PR. Nice work with the shortcut!

Sara`, ago(10, 18), {}],
  ['sara', ['karim'], 'Question about the weekly review', `Hi Karim,

Thank you for the review. Could we talk about **empty states** in Saturday's meeting?

Best,
Sara`, ago(9, 20), {}],
  ['sara', ['youssef', 'omar'], 'Re: Pagination: 15 per page?', `Agreed — **15 per page** is perfect.

Sara`, ago(4, 18), {}],
];

/** One unfinished draft in Sara's Drafts. */
export const DRAFT = {
  to: ['karim'],
  subject: 'Weekly update — week 2',
  body: 'Hi Karim,\n\nThis week I finished:\n- The reader view\n- ',
};

/** One email Sara scheduled for later (sent automatically in ~3 hours). */
export const SCHEDULED = {
  inHours: 3,
  to: ['omar', 'mona', 'youssef'],
  subject: 'Meeting notes — Saturday',
  body: 'Hi team,\n\nHere are the notes from our meeting:\n\n1. Finish **drafts** by Tuesday\n2. Test on phones\n3. Demo on Saturday\n\nSara',
};
