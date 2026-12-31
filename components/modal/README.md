# ✅ modal — النافذة المنبثقة

**جزء جاهز.** يُستخدم كما هو في كل المكوّنات. لا تعدّله إلا بموافقة قائد الفريق.

## أين يظهر؟

![preview](preview.png)

## ماذا يقدّم

النافذة المنبثقة الأساسية التي تستخدمها مكوّنات كثيرة: الملاحظة، والباقات، وتأكيد الحذف، وسؤال حفظ المسودة، ونموذج التصنيف.

## الاستخدام

```js
import { openModal, confirmModal, choiceModal } from '../modal/modal.js';
openModal({ title: 'Hello', body: myElement, actions: [{ label: 'Cancel' }, { label: 'Save', kind: 'primary', onClick: save }] });
confirmModal({ title: 'Delete?', confirmText: 'Delete', danger: true, onConfirm: remove });
```
`onClick` يُرجع `false` ليُبقي النافذة مفتوحة.

## الملفات

| الملف | ماذا يحتوي |
|---|---|
| `modal.html` | قالب ‎<template id="tpl-modal">‎: عنوان، نص، محتوى، أزرار. |
| `modal.css` | الخلفية الضبابية والنافذة. |
| `modal.js` | openModal · confirmModal · choiceModal · isModalOpen. |
