# ✅ toast — الإشعارات الصغيرة

**جزء جاهز.** يُستخدم كما هو في كل المكوّنات. لا تعدّله إلا بموافقة قائد الفريق.

## أين يظهر؟

![preview](preview.png)

## ماذا يقدّم

رسائل صغيرة تظهر أسفل الشاشة بعد أي فعل: «تم الإرسال»، «نُقلت إلى المحذوفات» مع زر «تراجع».

## الاستخدام

```js
import { toast } from '../toast/toast.js';
toast('Message sent');
toast('Something went wrong', 'error');
toast('Moved to Trash', { action: { label: 'Undo', onClick: undo } });
```

## الملفات

| الملف | ماذا يحتوي |
|---|---|
| `toast.html` | مكان الإشعارات + قالب الإشعار. |
| `toast.css` | الشكل والحركة. |
| `toast.js` | toast(message, options). |
