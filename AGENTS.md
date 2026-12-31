# AGENTS.md — DevoriaMail

Instructions for any AI agent, coding assistant or chatbot working on this project
(Claude, ChatGPT, Codex, Cursor, Copilot, Gemini, Windsurf…). `CLAUDE.md` holds the same content.
Read this whole file before you read or change anything.

## The project

DevoriaMail is a mail service built as a **learning project** for Devoria students (Project 2).
It is written in **vanilla HTML, CSS and JavaScript (ES modules)**, with no frameworks, no npm, no build step and no backend.
Students build one component each, often with help from an AI. Your code must stay simple enough for a student to read and explain.

## Current state

- The 15 task components start as **dummy boxes**: a dashed square with the task number, name and a short description (`.dummy` classes in `shared-ui.css`). Each dummy already exports the same functions the finished component must export, so the app runs from day one.
- Each dummy box has an **(i) button** that opens a full-screen panel with the task's README and screenshots (`components/dummy-info/`, temporary ready part).
- **The dummy box and its (i) button are placeholders. They must be fully replaced by the real component code**: no `.dummy` markup and no `data-info` button may remain in a finished task.
- A task is done when its dummy is replaced by the real component and every other part of the app still works.
- `components/dev-triggers/` is a **temporary** ready part. The ⚡ button at the bottom right opens screens and popups that have no buttons yet. Never add task logic to it. Remove it only when every task is finished.
- `preview.png` in each folder shows what the finished component must look like.

## Run & check

- Run with any static server: VS Code **Live Server**, or `python3 -m http.server` / `npx serve .` from the project root.
- `file://` does not work, because components are loaded with `fetch`.
- Signed in as Sara by default. Every demo password is `123456`.
- Before saying you're done: open the app, use the feature, and confirm the browser console shows no errors. Check desktop (1440px) and phone (390px) widths.

## Map

```
index.html                 component slots + one <link> per component CSS
data/data.js               starting data (plain variables)                      READY
js/app.js                  starts the app, routes, keyboard shortcuts            READY
js/core/                   loader · store · seed · router · dom · markdown · utils   READY
js/services/               auth · mail · labels · drafts · search · plans (data logic)   READY
components/<name>/
  <name>.html              markup; repeated parts live in <template id="tpl-…">
  <name>.css               styles for this component only
  <name>.js                exports init() and/or render() and helper functions
  README.md                the task (Arabic) and its "done when" checklist
  preview.png              screenshot with this component's area in a red box
```

**Ready parts** (do not change without the team lead): `shared-ui`, `app-shell`, `modal`, `toast`, `dev-triggers` (temporary), `dummy-info` (temporary), `js/`, `data/`, `index.html`.
**Student tasks:** `auth`, `sidebar`, `topbar`, `account-menu`, `search-panel`, `mail-list`, `mail-row`, `mail-view`, `compose`, `editor`, `schedule-menu`, `labels`, `note-popup`, `plans-popup`, `contacts`.

## How it works

1. `js/core/loader.js` fills every `[data-component="x"]` with `components/x/x.html`, nested components included. It then turns `<i data-icon="name">` into SVG icons (`components/shared-ui/icons.js`).
2. `js/core/seed.js` builds the in-memory database (`js/core/store.js` → `db`) from `data/data.js`. There is **no localStorage**, so a refresh resets everything.
3. `js/app.js` calls each component's `init()` once, then the router calls the `render()` functions for the current hash.
4. Any data change goes through `js/services/*`, then `store.save()`, then a `dm:change` event, and the current page re-renders.

Routes: `#/login` `#/register` `#/mail/inbox|starred|sent|drafts|scheduled|trash` `#/label/:id` `#/search?q=` `#/email/:id` `#/contacts`

## Rules

1. **Stay in scope.** Change only the folder of the component you were asked about. If another folder needs a change, stop and say so instead of editing it.
2. **Keep the ready parts as they are.** Use their exported functions; don't rewrite them.
3. **Markup in HTML, not in JS.** Put repeated markup in a `<template>` in the component's `.html`. In JS use `clone('tpl-…')` and `fill(el, { field: value })` from `js/core/dom.js`. Build an HTML string in JS only for tiny bits such as an icon.
4. **Styles:** only `var(--…)` tokens from `shared-ui.css` for colors, radius and shadows. Prefix classes with the component's name (for example `.mlist__…`), and include a phone layout.
5. **Data:** read and change data only through `js/services/*`. Never touch `db` from a component, never add localStorage, never fetch remote data.
6. **Security:** put user text in with `textContent` or `fill()`. Use `innerHTML` only with `escapeHtml`, `highlight` or `renderMarkdown` output.
7. **No new tools:** no libraries, CDNs, TypeScript, bundlers or package.json.
8. **Student-level code:** small functions, clear names, short comments that say *why*. No clever one-liners.
9. **Keep it consistent:** match the style of the existing files (2-space indent, single quotes, semicolons, ES modules, relative imports ending in `.js`).
10. **Ask when unsure.** Don't invent features, rename files or restructure folders on your own.

## Recipes

**Work on a component task**
1. Read `components/<name>/README.md` and look at `preview.png`.
2. Keep the exported function names and arguments of the dummy `.js`; other parts call them.
3. Replace the dummy box and its (i) button with real code: build the HTML/CSS first, matching the screenshot. Then add the JS.
4. Tick every line of the "done when" checklist, then run the checks under "Run & check".

**Add an icon:** add an entry to `components/shared-ui/icons.js` (24×24, stroke paths), then use `<i data-icon="name"></i>`.

**Use a ready part**
- `toast('Saved')`, `toast('Oops', 'error')`, `toast('Moved', { action: { label: 'Undo', onClick } })`
- `openModal({ title, text, body, actions: [{ label, kind, onClick }] })`, `confirmModal({…})`, `choiceModal({…})`
- `setAvatar(el, user)`, `setPlanPill(el, planId)`, `setMeter(el, percent)`
- `showPage('list' | 'email' | 'contacts')`, `navigate('#/mail/inbox')`

**Services you can call**
- `auth`: `currentUser` `allUsers` `findUser` `deviceAccounts` `login` `register` `switchTo` `logout`
- `mail`: `list(view, tab)` `get` `counts` `person` `send` `schedule` `sendNow` `cancelSchedule` `markRead` `setStar` `toggleStar` `trash` `restore` `deleteForever` `emptyTrash` `setLabel` `setNote` `deliverDue` `PAGE_SIZE`
- `labels`: `list` `find` `create` `edit` `remove` `LABEL_COLORS`
- `drafts`: `list` `get` `save` `remove` `isEmpty`
- `search`: `parseQuery` `buildQuery` `describe`
- `plans`: `PLANS` `planOf` `usage` `choose`

**A new service function or route is needed:** that changes a ready part. Propose the change to the team lead instead of making it.

## Language

Code, comments and commit messages are in English. Component READMEs are in Arabic (Fusha) for the students. Answer a student in the language they write in.
