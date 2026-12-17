# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · **العربية** · [Français](README-fr.md) · [Português (Brasil)](README-pt-BR.md) · [日本語](README-ja.md) · [한국어](README-ko.md)

<div dir="rtl" lang="ar">

**عزل على مستوى نظام التشغيل لوكلاء الذكاء الاصطناعي الأكثر استخدامًا.**

يقرأ الوكلاء الملفات وينفذون الأوامر ويشغّلون أدوات مثل Python وNode.js لإنجاز المهام. ترث هذه البرامج عادةً أذونات حسابك: تستطيع العمل على ملفات المشروع، لكنها قد تعدّل أيضًا ملفات خارج نطاق المهمة.

يشغّل FinShield عمليات تنفيذ الوكلاء المدعومين وأدواتهم داخل بيئة عزل بنظام التشغيل، ويطبّق الحدود المضبوطة على الوصول إلى الملفات وعمليات النظام والوصول إلى سطح المكتب وأجهزة Windows. ويمكن لـ Inspector الاحتفاظ بالتفاعلات المدعومة مع النماذج وفحص النص الحساس قبل إرسال الطلب، مع إجراءات للتنبيه أو طلب التأكيد أو الحظر وفقًا للسياسة.

[البدء السريع](#install-and-connect-your-agent) · [التوثيق](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [التنزيل](https://github.com/finogeeks/finsafe/releases/latest)

يتوفر التوثيق الكامل [بالإنجليزية](https://finshield.finogeeks.club/en/) و[الصينية المبسطة](https://finshield.finogeeks.club/zh-CN/).

## الوكلاء المدعومون

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex وClaude Code وPi وGemini وKimi Code وGitHub Copilot وKilo وHermes وOpenCode وDeepSeek Harness وWorkBuddy وQwen وDoubao وغيرها من واجهات وكلاء Python / Node.js لسطر الأوامر">
</picture>

يتكامل FinShield مع واجهات سطر الأوامر لوكلاء Python / Node.js، ومنها Codex وClaude Code وPi وGemini وKimi Code وGitHub Copilot. تستخدم تطبيقات سطح المكتب التكامل عبر المُشغّل أو الإضافة، كما توضح الصورة. اختر الدليل الخاص بنوع الوكيل الذي تستخدمه.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [إضافة Kilo التجريبية](https://finshield.finogeeks.club/en/agents/kilo.html) · [جميع طرق التكامل](https://finshield.finogeeks.club/en/agents/compatibility.html)

## التحقق من الحماية

تتحقق الأمثلة التالية من أذونات الملفات وفحص محتوى الطلبات. أكمل [التثبيت وإعداد المضيف](#install-and-connect-your-agent)، ثم اختر منصتك. تستخدم الأمثلة ملفات اختبار وخدمات محلية، دون ربط وكيل أو حساب نموذج. اسم أداة سطر الأوامر هو `finsafe`.

### Windows

استخدم PowerShell. يتطلب مثال الملفات إعداد أذونات الأدلة الافتراضية؛ ويتطلب مثال Inspector تثبيت FinShield لنظام Windows يتضمن `finsafe demo inspector`.

#### أذونات الملفات: اختبار الحذف في دليل للقراءة فقط

أنشئ ملف اختبار في الدليل المؤقت وآخر في دليل بيانات FinShield نفسه. يسمح الإعداد الافتراضي بالكتابة في الأول، ويجعل الثاني للقراءة فقط بالنسبة إلى العمليات المعزولة. ينشئ PowerShell العادي الملفات، ويشغّل `finsafe run` أمر الحذف داخل بيئة العزل:

<div dir="ltr">

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# تنجح عملية الحذف.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# يُرفض الوصول. يبقى الملف.
```

</div>

أنشأ المستخدم نفسه الملفين؛ وتفسّر أذونات الأدلة داخل بيئة العزل اختلاف النتيجتين. وقد تظل المسارات الأخرى القابلة للكتابة قابلةً للتعديل أو الحذف. راجع [القواعد الافتراضية](https://finshield.finogeeks.club/en/protection/defaults.html).

#### فحص المحتوى: منع وصول النص الحساس إلى النموذج

ابدأ العرض المحلي لـ Inspector:

<div dir="ltr">

```powershell
finsafe demo inspector
```

</div>

يفتح الأمر صفحة محلية ويبدأ تشغيل مستقبِل يحاكي نموذجًا. أبقِ **Block** محددًا وأرسل المثالين الجاهزين. قارن نتيجة الفحص بسجل المستقبِل:

1. **Ordinary message** (رسالة عادية): يجيز الفحص الطلب ويتلقاه المستقبِل.
2. **Resident ID** (رقم هوية صينية اصطناعي): تتطابق إحدى قواعد المعلومات الحساسة، فيُحظر الطلب ولا يتلقى المستقبِل أي طلب.

بدّل إلى **Warn** أو **Ask** لمقارنة طرق المعالجة. يستخدم العرض مسار الفحص الحقيقي، ولا يتطلب مفتاح API أو YAML، ولا يفعّل الفحص في التطبيقات الأخرى. وهو لا يوضح فك تشفير HTTPS أو اعتراض طلبات وكيل حقيقي. اضغط **Ctrl+C** للإيقاف. [خطوات التشغيل وتنظيف ملفات الاختبار](https://finshield.finogeeks.club/en/getting-started/demos.html).

### macOS / Linux

نزّل حزمة CLI المناسبة لنظامك واستخرجها، ثم أكمل [إعداد المنصة](https://finshield.finogeeks.club/en/getting-started/install.html). ويحتاج Linux أيضًا إلى تبعيات العزل وأذوناته المطلوبة. شغّل الأمر التالي من مجلد الاستخراج:

<div dir="ltr">

```sh
./finsafe --visual
```

</div>

يفتح الأمر صفحة مقارنة محلية. اختر **File vault** واحتفظ بالقواعد الأولية. قارن الوصول إلى الملف نفسه عند تعطيل العزل وعند تفعيله:

1. **Project brief**: يمكن قراءة الملف عند تعطيل العزل وعند تفعيله.
2. **Salary data**: يمكن قراءة ملف الرواتب الاصطناعي عند تعطيل العزل، ويُمنع الوصول إليه عند تفعيله.

ينشئ العرض ملفات اصطناعية ويعرض الأوامر المنفّذة فعليًا إلى جانب نتائجها. لا تحتاج إلى كتابة YAML يدويًا. اضغط **Ctrl+C** للإيقاف. [الخطوات الكاملة](https://finshield.finogeeks.club/en/getting-started/demos.html).

## القدرات الأساسية

| القدرة | وظيفتها |
| --- | --- |
| **أذونات الملفات** | تطبّق قواعد القراءة فقط والكتابة ومنع الوصول على مسارات محددة، لتقييد القراءة والتعديل والحذف. |
| **النظام والعمليات** | تقيّد الوصول إلى العمليات الأخرى والتغييرات في إعدادات النظام. |
| **سطح المكتب وأجهزة Windows** | تطبّق الحدود المضبوطة على العمليات المدعومة لالتقاط الشاشة والوصول إلى الكاميرا والميكروفون وعمليات سطح المكتب. |
| **Inspector** | في مسارات الطلبات المتكاملة، يحتفظ بالمحادثات والتفاعلات المدعومة مع الأدوات عند ضبطه لذلك، ويفحص النص الحساس الصادر ثم ينبّه أو يطلب تأكيدًا أو يحظر. |

يعتمد النطاق الفعّال على الإعداد وطريقة التشغيل. فمثلًا، تستخدم إضافتا DSH وOpenCode على Windows شبكة المضيف افتراضيًا؛ ولا يؤدي تثبيت الإضافة إلى تفعيل فحص محتوى الطلبات. راجع [القواعد الافتراضية](https://finshield.finogeeks.club/en/protection/defaults.html) و[نطاق فحص PII](https://finshield.finogeeks.club/en/protection/network-pii.html).

<a id="install-and-connect-your-agent"></a>

## التثبيت وربط وكيلك

اختر الوكيل الذي تستخدمه. يدعم OpenCode وDSH Desktop التثبيت عبر الإضافات؛ أما التكاملات الأخرى، فاتبع دليلها لتشغيلها من خلال FinShield.

| طريقة التكامل | ابدأ هنا |
| --- | --- |
| OpenCode Desktop على Windows | <span dir="ltr">`opencode plugin add @finogeeks2026/finshield-opencode`</span>. [الدليل، بما فيه أداة سطر الأوامر المرفقة مع Desktop](https://finshield.finogeeks.club/en/agents/opencode.html). |
| DSH Desktop على Windows وmacOS | من **Plugins → Add plugin**، أضف <span dir="ltr">`@finogeeks2026/finshield-dsh`</span>. [الدليل](https://finshield.finogeeks.club/en/agents/dsh.html). |
| وكلاء Windows الآخرون | نزّل برنامج تثبيت Windows من [أحدث إصدار](https://github.com/finogeeks/finsafe/releases/latest)، ثم اتبع [دليل سطر الأوامر أو سطح المكتب](https://finshield.finogeeks.club/en/getting-started/install.html). |
| macOS / Linux | نزّل حزمة سطر الأوامر المطابقة من [Releases](https://github.com/finogeeks/finsafe/releases/latest) واتبع [دليل المنصة](https://finshield.finogeeks.club/en/getting-started/install.html). |

تُعدّ الإضافات المكونات الأصلية وأذونات الأدلة في الخلفية. اتبع مطالبات التفويض أثناء التثبيت أو الترقية. وعندما يكتمل الإعداد ويُطلب إعادة تشغيل الوكيل، احفظ مهمتك وأغلق الوكيل ثم افتحه مجددًا. تُطبّق قواعد الأذونات المُعدّة عند التشغيل اللاحق من خلال هذا التكامل. وتشرح الأدلة الخاصة إعداد CLI المستقلة ومُشغّل سطح المكتب.

في تثبيت Windows المستقل الافتراضي، إذا لم تكن `finsafe` ضمن `PATH`، فاستبدلها في الأمثلة بـ <span dir="ltr">`& "$env:ProgramFiles\FinSAFE\finsafe.exe"`</span>. يشرح [دليل التثبيت](https://finshield.finogeeks.club/en/getting-started/install.html) أدوات التثبيت دون اتصال والمسارات المخصصة.

## العزل الأصلي على كل منصة

يستخدم FinShield آليات العزل في نظام تشغيل المضيف. يدعم Windows الإضافات ومشغّل سطح المكتب وسطر الأوامر. ويدعم macOS إضافة DSH Desktop وسطر الأوامر المستقل، بينما يستخدم Linux سطر الأوامر المستقل.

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

تسمح قواعد Windows الافتراضية بالكتابة على نطاق واسع في نظام الملفات، مع قواعد لمنع الوصول أو للقراءة فقط في مسارات محددة. وتظل الملفات القابلة للكتابة قابلةً للتعديل أو الحذف. ولا تُطبّق سياسة محتوى Inspector إلا على الطلبات المدعومة التي تمر عبره؛ كما يتطلب فحص HTTPS الثقة والإعداد المناسبين. [الإعداد](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [البنية الأمنية](https://finshield.finogeeks.club/en/architecture/).

</details>

## نتائج التقييمات

تقارن تقييمات DSH الأربعة هذه على Windows بين التشغيل العادي والتشغيل مع حماية FinShield في التقاط الشاشة والنوافذ المنبثقة وإنهاء العمليات وحذف الأدلة. اختر صورة GIF للاطّلاع على شروط التجربة وتسجيلاتها ونتائجها.

| [تسرب الخصوصية](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [إرباك سطح المكتب](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [الإضرار بالنظام](https://safety.finaios.ai/agents/dsh/index.html#system) | [حذف البيانات](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="مقارنة تسرب المعلومات عبر التقاط الشاشة"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="مقارنة إغراق سطح المكتب بالنوافذ المنبثقة"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="مقارنة الإنهاء القسري للعمليات"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="مقارنة حذف دليل محمي"></a> |
| قراءة محتوى الشاشة | إنشاء نوافذ منبثقة متكررة | إنهاء عمليات أخرى | حذف الأدلة المحمية |

تعيد صور GIF استخدام معاينات إضافة DSH، مع مقتطفات من تشغيل كل تجربة. وتوثّق صفحاتها الشروط والإعدادات ونطاق الأذونات. وينشر [Safety Arena](https://safety.finaios.ai/) أيضًا تقييمات Codex CLI وClaude Code وWorkBuddy، مرتبةً حسب الوكيل والسيناريو.

## التطوير والدعم

[التوثيق](https://finshield.finogeeks.club/en/) · [المدونة التقنية](https://finshield.finogeeks.club/en/blog/) · [SDK والتكامل](https://finshield.finogeeks.club/en/development/) · [حزمة تطوير إضافات PII](https://finshield.finogeeks.club/en/development/pii.html) · [الإبلاغ عن مشكلة](https://github.com/finogeeks/finsafe/issues/new/choose) · [المساهمة](CONTRIBUTING.md) · [سجل الإصدارات](CHANGELOG.md)

تتضمن حزمة PII البروتوكول وأمثلة اكتشاف البيانات الحساسة وطمسها وأدوات محلية لتصحيح الأخطاء. استخدم الإصدار المطابق لمنتجك؛ وتُسجّل معلومات الإصدار في <span dir="ltr">`pii-plugins/release.json`</span>.

ينشر هذا المستودع الإصدارات ومواد التكامل والتوثيق. ويُحفظ الكود المصدري للمحرك الأساسي في مستودع خاص.

استخدام FinShield Personal Edition مجاني وفقًا لشروط المنتج. ويتطلب الاستخدام التجاري للإضافات المطوّرة بهذه الحزمة إذنًا كتابيًا مسبقًا من Finogeeks. ولا يمنح الاستخدام المجاني للإصدار الشخصي ترخيصًا تجاريًا للإضافات. راجع [ترخيص حزمة التطوير](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE). للتواصل: [contact@finogeeks.com](mailto:contact@finogeeks.com).

</div>
