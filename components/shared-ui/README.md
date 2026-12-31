# ✅ shared-ui — الواجهة المشتركة

**جزء جاهز.** يُستخدم كما هو في كل المكوّنات. لا تعدّله إلا بموافقة قائد الفريق.

## أين يظهر؟

![preview](preview.png)

## ماذا يقدّم

بناء القطع الصغيرة التي يستخدمها التطبيق كله: الألوان والمتغيرات (tokens)، والأزرار، وحقول الإدخال، وصندوق الاختيار (checkbox)، والصورة الرمزية (avatar)، والوسوم (chips)، والشارات (badges)، وشريط السعة (meter)، والقائمة المنسدلة، وتنسيق نص Markdown، والأيقونات.

## الاستخدام

```html
<button class="btn btn--primary"><i data-icon="send"></i> Send</button>
<span class="avatar"></span>   <span class="chip" style="--c:#2E6BF0">Team</span>
```
```js
import { setAvatar, setPlanPill, setMeter } from '../shared-ui/shared-ui.js';
import { icon } from '../shared-ui/icons.js';
```
افتح `shared-ui.html` بـ Live Server لترى كل القطع.

## الملفات

| الملف | ماذا يحتوي |
|---|---|
| `shared-ui.css` | كل المتغيرات (الألوان، الزوايا، الظلال) وكل القطع المشتركة. |
| `shared-ui.html` | صفحة معرض مستقلة تعرض كل القطع — افتحها مباشرة بـ Live Server. |
| `shared-ui.js` | دوال صغيرة: setAvatar · setPlanPill · setMeter. |
| `icons.js` | كل الأيقونات، والدالة hydrateIcons التي تحوّل ‎<i data-icon="star">‎ إلى أيقونة حقيقية. |
