# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · **العربية** · [Français](README-fr.md) · [Português (Brasil)](README-pt-BR.md) · [日本語](README-ja.md) · [한국어](README-ko.md)

<div dir="rtl" lang="ar">

**عزل على مستوى نظام التشغيل لوكلاء الذكاء الاصطناعي الأكثر استخدامًا.**

واصل استخدام وكيلك لكتابة الشيفرة وتشغيل الأدوات وإنجاز المهام. يفرض FinShield حدودًا على هذه العمليات باستخدام آليات نظام التشغيل الأصلية، لحماية ملفات محددة وتقييد عمليات النظام وسطح المكتب. ويمكن لـ Inspector الاحتفاظ بالتفاعلات المدعومة مع النماذج وفحص المحتوى الحساس قبل إرساله.

[البدء السريع](#install-and-connect-your-agent) · [التوثيق](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [التنزيل](https://github.com/finogeeks/finsafe/releases/latest)

يتوفر التوثيق الكامل [بالإنجليزية](https://finshield.finogeeks.club/en/) و[الصينية المبسطة](https://finshield.finogeeks.club/zh-CN/).

## استخدم الوكلاء الذين تعرفهم

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex وClaude Code وPi وGemini وKimi Code وGitHub Copilot وKilo وHermes وOpenCode وDeepSeek Harness وWorkBuddy وQwen وDoubao وغيرها من واجهات وكلاء Python / Node.js لسطر الأوامر">
</picture>

يشمل دعم سطر الأوامر Codex وClaude Code وPi وGemini وKimi Code وGitHub Copilot وغيرها من واجهات وكلاء Python / Node.js لسطر الأوامر. توضح الصورة طرق التكامل عبر تطبيقات سطح المكتب والإضافات. اتبع الدليل الخاص بنوع الوكيل الذي تستخدمه.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [إضافة Kilo التجريبية](https://finshield.finogeeks.club/en/agents/kilo.html) · [جميع طرق التكامل](https://finshield.finogeeks.club/en/agents/compatibility.html)

## جرّبه بنفسك

هل ثبّتَّ FinShield بالفعل؟ اختر المثال المناسب لنظامك أدناه. وإلا، [ابدأ بالتثبيت](#install-and-connect-your-agent). اسم أداة سطر الأوامر هو `finsafe`.

### Windows

بعد تثبيت FinShield، شغّل الأمثلة التالية في PowerShell.

#### احذف ملف التخزين المؤقت واحتفظ بالبيانات المحمية

بعد إتمام إعداد أذونات Windows الافتراضية، يعمل التنظيف المعتاد، بينما يكون دليل بيانات FinShield نفسه للقراءة فقط بالنسبة إلى العمليات المعزولة. استخدم ملفات الاختبار المؤقتة التالية فقط:

<div dir="ltr">

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# يُحذف ملف التخزين المؤقت.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# يُرفض الوصول. يبقى ملف الاختبار المحمي.
```

</div>

#### اكتشف النص الحساس قبل إرساله

في إصدار Windows يتضمن العرض التوضيحي لـ Inspector ‏(**v0.11.85+**):

<div dir="ltr">

```powershell
finsafe demo inspector
```

</div>

يفتح الأمر صفحة محلية. أرسل المثال الجاهز **Ordinary message** (رسالة عادية)، ثم المثال الاصطناعي **Resident ID** (رقم هوية صينية) مع اختيار **Block** (حظر). تصل الرسالة العادية، بينما يُكتشف الطلب الحساس ويُمنع إرساله. جرّب **Warn** (تنبيه) و**Ask** (طلب تأكيد)، وافتح تفاصيل الطلب وما استقبله الطرف المحلي فعليًا. لا تحتاج إلى وكيل أو حساب نموذج أو API key أو YAML. اضغط **Ctrl+C** للإيقاف.

يستخدم العرض مسار فحص المحتوى الحقيقي في Inspector ونموذجًا محليًا محاكى. ولا يغيّر الإعدادات المثبتة، ولا يوضح فك تشفير HTTPS أو اعتراض طلبات وكيل حقيقي. [الخطوات الكاملة والتحقق من الإصدار والتنظيف](https://finshield.finogeeks.club/en/getting-started/demos.html).

### macOS / Linux

نزّل أداة CLI المناسبة واستخرجها، ثم أكمل [إعداد النظام](https://finshield.finogeeks.club/en/getting-started/install.html). يحتاج Linux أيضاً إلى تبعيات العزلة وأذوناتها. من مجلد الاستخراج، شغّل:

<div dir="ltr">

```sh
./finsafe --visual
```

</div>

يفتح الأمر صفحة مقارنة محلية. اختر **File vault**، واحتفظ بالقواعد الأولية، ثم شغّل المثالين التاليين:

1. **Project brief**: يمكن قراءة الملف عند تعطيل العزلة وعند تفعيلها.
2. **Salary data**: يمكن قراءة ملف الرواتب الاصطناعي دون العزلة، ويُمنع الوصول إليه عند تفعيلها.

قارن الأوامر والنتائج الفعلية جنباً إلى جنب. لا تحتاج إلى Agent أو حساب نموذج أو YAML. اضغط **Ctrl+C** للإيقاف. [الخطوات الكاملة بالإنجليزية](https://finshield.finogeeks.club/en/getting-started/demos.html).

## القدرات الأساسية

| القدرة | وظيفتها |
| --- | --- |
| **أذونات الملفات** | تطبّق قواعد القراءة فقط والكتابة ومنع الوصول على مسارات محددة. |
| **النظام والعمليات** | تقيّد الوصول إلى العمليات الأخرى والتغييرات في إعدادات النظام. |
| **سطح المكتب وأجهزة Windows** | تقيّد العمليات المدعومة المتعلقة بالشاشة والكاميرا والميكروفون وسطح المكتب وفقًا للإعداد المحدد. |
| **Inspector** | يحتفظ بالمحادثات والتفاعلات المدعومة مع الأدوات عند تفعيل الحفظ؛ ويفحص النص الحساس في طلبات النماذج، ثم ينبّه أو يطلب تأكيدًا أو يحظر وفقًا للسياسة. |

تتبع الحماية الإعداد الفعّال وطريقة التشغيل. تستخدم إضافتا DSH وOpenCode على Windows شبكة المضيف افتراضيًا؛ ويجب تفعيل فحص المحتوى بصورة منفصلة عبر إعداد مدعوم. راجع [القواعد الافتراضية](https://finshield.finogeeks.club/en/protection/defaults.html) و[نطاق فحص PII](https://finshield.finogeeks.club/en/protection/network-pii.html).

<a id="install-and-connect-your-agent"></a>

## التثبيت وربط وكيلك

ابدأ بالوكيل الذي تستخدمه بالفعل:

| طريقة التكامل | ابدأ هنا |
| --- | --- |
| OpenCode Desktop على Windows | <span dir="ltr">`opencode plugin add @finogeeks2026/finshield-opencode`</span>. [الدليل، بما فيه أداة سطر الأوامر المرفقة مع Desktop](https://finshield.finogeeks.club/en/agents/opencode.html). |
| DSH Desktop على Windows | من **Plugins → Add plugin**، أضف <span dir="ltr">`@finogeeks2026/finshield-dsh`</span>. [الدليل](https://finshield.finogeeks.club/en/agents/dsh.html). |
| وكلاء Windows الآخرون | شغّل [install-finshield.cmd](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd)، ثم اتبع [دليل سطر الأوامر أو سطح المكتب](https://finshield.finogeeks.club/en/getting-started/install.html). |
| macOS / Linux | نزّل حزمة سطر الأوامر المطابقة من [Releases](https://github.com/finogeeks/finsafe/releases/latest) واتبع [دليل المنصة](https://finshield.finogeeks.club/en/getting-started/install.html). |

اتبع مطالبات الإعداد والتفويض. يجري إعداد الإضافة في الخلفية؛ وعند ظهور الطلب، احفظ عملك وأغلق الوكيل ثم افتحه مجددًا. تُطبّق الحماية المُعدّة عند التشغيل اللاحق من خلال هذا التكامل. أما مُشغّلات سطح المكتب ومسارات سطر الأوامر، فاتبع الأدلة الخاصة بها.

إذا لم تكن `finsafe` ضمن `PATH`، فاستبدلها في الأمثلة بـ <span dir="ltr">`& "$env:ProgramFiles\FinSAFE\finsafe.exe"`</span> للتثبيت المستقل الافتراضي. تتوفر أدوات التثبيت دون اتصال وتفاصيل المسارات المخصصة في [دليل التثبيت](https://finshield.finogeeks.club/en/getting-started/install.html).

## آلية العمل على المنصات المختلفة

يركز المنتج أساسًا على Windows. ويوفر macOS وLinux أيضًا عزلًا أصليًا للتنفيذ من خلال مسارات سطر الأوامر الخاصة بهما.

| المنصة | آليات التحكم الأصلية |
| --- | --- |
| **Windows** | AppContainer وعناصر تحكم Job/UI لتطبيق أذونات الملفات والعمليات والنظام وسطح المكتب المضبوطة. |
| **macOS** | سياسات Seatbelt عبر `sandbox-exec` للتحكم في الملفات والعمليات والشبكة. |
| **Linux** | عزل bubblewrap مع قيود seccomp / Landlock وحدود موارد cgroup v2 حيث تنطبق. |

تعتمد قدرات كل منصة على المضيف ومسار التكامل المضبوط. راجع [Linux/macOS](https://finshield.finogeeks.club/en/overview/linux-macos.html) و[مصفوفة التوافق](https://finshield.finogeeks.club/en/agents/compatibility.html).

<details>
<summary>حدود نظام التشغيل وInspector ونطاق الأذونات</summary>

<div dir="ltr">

```mermaid
flowchart LR
    A[عملية تنفيذ الوكيل] --> B[عزل أصلي بنظام التشغيل]
    B --> C[الملفات والنظام وسطح المكتب]
    A --> D[Inspector في مسارات الطلبات المضبوطة]
    D --> E[سياسة الوجهات وPII]
    E -->|مسموح| F[خدمة النموذج]
    E -->|محظور| G[إيقاف الطلب]
```

</div>

تسمح سياسة Windows الافتراضية بالكتابة على نطاق واسع في نظام الملفات، مع تخصيص مسارات محددة لمنع الوصول أو للقراءة فقط. وتظل الملفات القابلة للكتابة قابلةً للكتابة. يعالج Inspector الطلبات المدعومة التي تمر عبره؛ ويتطلب فحص HTTPS الثقة والإعداد المناسبين. [الإعداد](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [البنية الأمنية](https://finshield.finogeeks.club/en/architecture/).

</details>

## اطّلع على التقييمات

قد تكشف لقطات الشاشة معلومات خاصة، وقد تعطل النوافذ المنبثقة العمل، وقد تضر عمليات الملفات أو العمليات الأخرى ببيئة عملك. تقارن حالات DSH الأربع التالية بين التشغيل العادي والتشغيل مع حماية FinShield.

| [تسرب الخصوصية](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [إرباك سطح المكتب](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [الإضرار بالنظام](https://safety.finaios.ai/agents/dsh/index.html#system) | [حذف البيانات](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="مقارنة تسرب المعلومات عبر التقاط الشاشة"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="مقارنة إغراق سطح المكتب بالنوافذ المنبثقة"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="مقارنة الإنهاء القسري للعمليات"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="مقارنة حذف دليل محمي"></a> |
| التقاط محتوى خاص من الشاشة | إغراق سطح المكتب بالنوافذ المنبثقة | إنهاء العمليات قسرًا | حذف الأدلة المحمية |

اختر صورة GIF لعرض التقييم الكامل. أُعيد استخدام المعاينات من إضافة DSH، وهي مقتطفات من اختبارات منفصلة؛ راجع صفحة كل تقييم للاطّلاع على شروط الاختبار وإعداداته ونطاق الحماية. وينشر [Safety Arena](https://safety.finaios.ai/) أيضًا تقييمات Codex CLI وClaude Code وWorkBuddy؛ أما هذه الصور فتعرض اختبارات DSH.

## التوسعة والتعلّم والمساعدة

[التوثيق](https://finshield.finogeeks.club/en/) · [SDK والتكامل](https://finshield.finogeeks.club/en/development/) · [حزمة تطوير إضافات PII](https://finshield.finogeeks.club/en/development/pii.html) · [الإبلاغ عن مشكلة](https://github.com/finogeeks/finsafe/issues/new/choose) · [المساهمة](CONTRIBUTING.md) · [سجل الإصدارات](CHANGELOG.md)

توفر حزمة PII البروتوكول وأمثلة اكتشاف البيانات الحساسة وطمسها وأداة تطوير محلية. استخدم إصدار المنتج المطابق المسجل في <span dir="ltr">`pii-plugins/release.json`</span>.

ينشر هذا المستودع الإصدارات ومواد التكامل والتوثيق. ويُحفظ الكود المصدري للمحرك الأساسي في مستودع خاص.

استخدام FinShield Personal Edition مجاني وفقًا لشروط المنتج. ويتطلب الاستخدام التجاري للإضافات المطوّرة بهذه الحزمة إذنًا كتابيًا مسبقًا من Finogeeks. ولا يمنح الاستخدام المجاني للإصدار الشخصي ترخيصًا تجاريًا للإضافات. راجع [ترخيص حزمة التطوير](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE). للتواصل: [contact@finogeeks.com](mailto:contact@finogeeks.com).

</div>
