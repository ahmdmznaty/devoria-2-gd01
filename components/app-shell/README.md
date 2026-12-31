# ✅ app-shell — هيكل التطبيق

**جزء جاهز.** يُستخدم كما هو في كل المكوّنات. لا تعدّله إلا بموافقة قائد الفريق.

## أين يظهر؟

![preview](preview.png)

## ماذا يقدّم

الإطار الذي يجمع التطبيق: شاشة الدخول، أو (الشريط الجانبي + الشريط العلوي + صفحة واحدة في المنتصف). مسؤول عن إظهار الشاشة والصفحة الصحيحة، وعن قائمة الجوال المنزلقة.

## الاستخدام

```js
import { showScreen, showPage, openNav, closeNav } from '../app-shell/app-shell.js';
showPage('list');   // 'list' | 'email' | 'contacts'
```
لإضافة صفحة جديدة: أضف `<section data-page="…" data-component="…">` في `app-shell.html` ومسارًا في `js/app.js`.

## الملفات

| الملف | ماذا يحتوي |
|---|---|
| `app-shell.html` | أماكن المكوّنات: auth · sidebar · topbar · mail-list · mail-view · contacts. |
| `app-shell.css` | التخطيط فقط (grid) والتمرير، وتحويل الشريط الجانبي إلى قائمة منزلقة على الجوال. |
| `app-shell.js` | showScreen · showPage · openNav · closeNav. |
