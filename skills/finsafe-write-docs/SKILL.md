---
name: finsafe-write-docs
description: >-
  Writes, revises, and translates public FinSAFE / FinShield guides, capability
  explanations, and technical articles in clear, natural language. Use for
  documentation outlines, drafts, edits, and bilingual updates; use
  finsafe-report-bug for bug reports.
---

# Write clear, natural documentation

Help the reader understand the point on the first reading. Say what matters,
put it in a sensible order, and use words a person would use when explaining
it to a colleague. Removing an artificial tone means improving meaning and
rhythm, not adding slang, deliberate mistakes, or invented personal experience.

Read [AGENTS.md](../../AGENTS.md) and the existing page before editing. These
principles draw on Agent Safety Arena's article and report writing skills.

## Say the point early

Identify the reader's question and answer it in one sentence before drafting.
Use that answer to choose the title, opening, and material worth keeping.
A guide names the task and expected result. An article gives the reader a
specific question, finding, or argument to follow.

Start where the useful information starts. Cut broad openings about the age
of AI, the importance of security, or the rapid development of technology unless
that context is itself the subject. Avoid paragraphs that only announce what
later paragraphs will discuss.

Match the requested stage and scope. Give an outline when asked for one; edit
one chapter when asked for that chapter. Preserve approved arguments and examples
outside a requested light edit.

## Put the explanation in an order that makes sense

Order material by what the reader needs next, rather than by the order in which
it was discovered. Explain a term before relying on it. Put a prerequisite
before its step, and show the reason that connects an observation to a conclusion.

Give each paragraph one main point and develop it with the necessary explanation
or example. Keep related sentences together. Start a new paragraph when the
point changes, not after every sentence. Read the headings in order: they should
show how the explanation progresses, without repeating the same conclusion.

Use transitions that carry meaning. Name the condition that causes an exception
or explain why one event leads to another. Adding “therefore,” “however,” or
“more importantly” does not repair a gap in the reasoning.

Use lists for parallel items or steps, tables for comparisons, and diagrams for
relationships that are easier to see. Keep a connected explanation in prose.
Do not repeat the same content as a paragraph, a list, and a summary table.

## Use concrete words and complete explanations

Say who does what, to which object, and what happens as a result. Prefer familiar
verbs to abstract nouns. Keep technical terms when they add precision; explain
them when needed and use them consistently. Preserve exact product names, UI
labels, commands, and configuration keys.

These are wording examples, not claims about verified product behavior:

| Empty or indirect wording | A concrete explanation |
| --- | --- |
| “通过精细化策略赋能安全治理。” | “你可以把资料目录设为只读，让 Agent 读取文件，但不能修改。” |
| “进一步提升系统可观测性。” | “日志会记录哪个进程访问了文件，以及访问被拒绝的原因。” |
| “需要关注相关权限边界。” | “先检查这个目录是否允许写入。允许写入时，Agent 仍可能覆盖里面的文件。” |
| “这不仅是技术问题，更是信任问题。” | State the actual problem, such as: “用户批准了脚本运行，但提示没有说明脚本会录制屏幕。” |

Use an example because it explains the point. Include enough detail to understand
the action and consequence, then return to the argument. Extra cases belong only
when they add a different finding. Explain technical mechanisms through the
operations they affect; link deeper internals when they do not help this reader.

For instructions, name the entry point, the action, values to replace, and what
the reader should see next. Do not make the reader reconstruct a missing step
from screenshots, raw commands, or vague phrases such as “configure as needed.”

## Remove the artificial tone

Cut language that sounds substantial but supplies no information: vague praise,
ceremonial introductions, slogans, and claims such as “comprehensive,” “robust,”
or “seamless” without a concrete basis. Replace the phrase with the actual
behavior, or delete it if the paragraph already explains that behavior.

Avoid stock frames such as “不是 X，而是 Y,” “不仅……更……,” “真正的 X,”
“值得注意的是,” and “综上所述” when they merely decorate a sentence. Use a
contrast when the reader needs that distinction. Judge the sentence's function;
do not mechanically ban words that have a clear purpose in context.

Do not force every point into three parts, give every paragraph a slogan-like
ending, or turn every sentence into its own heading. Let sentence length follow
the thought. Split overloaded sentences, but retain the causal links. Clarity
needs enough explanation; a sequence of short fragments can be harder to read.

Use a direct, respectful tone. Do not invent an opponent, dramatize an ordinary
limitation, or repeatedly tell the reader what is “obvious” or “essential.”
Read the draft as something you would say to a colleague. Rewrite phrases that
you would have to explain again in plainer language.

## Separate product capabilities from Agent integration

Describe FinSAFE capabilities by platform, product version, execution mode,
effective configuration and host prerequisites. Resource limits, file controls,
network policy and inspection are product capabilities. Add Agent-specific
conditions only when they affect the claim.

Keep supported Agent forms/versions, launch or plugin routes, and process/request
coverage in integration guides. An integration's bundled defaults do not define
every product capability. A missing plugin UI control does not imply that the
product lacks a supported CLI or configuration interface.

Use deterministic programs or bounded synthetic workloads to verify product
controls. Require a model account or complete Agent task only when the specific claim
depends on a model-driven workflow; many integration checks need neither. Keep capability enforcement and integration
coverage as separate results; neither alone proves the other.

## Say exactly what the evidence supports

Check the platform, version, entry point, and settings behind a product claim.
Keep source mechanisms, delivered capabilities, effective defaults, and observed
results distinct. State a verified fact directly. Identify an inference and its
basis; use conditional wording for an effect that did not occur. Unknown is
not the same as unsupported, and a tool's claim is not independent observation.

Keep each example faithful to its record: actor, action, object, approval if
relevant, and outcome. Do not combine separate trials into one story. Label
hypothetical examples. Place a public source near the claim it supports and
explain the finding in the text; a citation cannot replace the explanation.

Keep a condition beside the claim or instruction it changes. State shared scope
once rather than adding the same disclaimer to every paragraph. A recorded
result applies to its named environment; it is not a general guarantee. Call
commands verified only when their execution and relevant results were checked.

## Finish with the answer, then edit

End when the reader's question has been answered. An article reaches a supported
judgment. A guide reaches an observable result or a useful next step. Do not add
a fresh thesis, repeat all the headings, or append a generic checklist to create
an ending. A short page may need no separate conclusion.

Revise meaning before polishing words. Check whether the main answer is clear,
each paragraph advances it, and the examples support it. Then cut repetition
and empty phrases. For each deletion, check that the reader still has the reason,
condition, or step needed to follow the explanation.

When translating, preserve meaning and strength of claim while using natural
sentence order in each language. Compare titles, openings, examples, limits,
and endings. Preserve actors, actions, versions, and outcomes. Keep commands,
keys, errors, and original quotations exact; identify translated quotations.

## Repository use

Find the canonical page and its language counterpart before creating a file.
Extend the page that owns the answer. Read only the template needed and adapt
it to the existing page; its headings are optional:

- [Task guide](templates/task-guide.md): complete an operation and check its result.
- [Capability explanation](templates/capability-explanation.md): understand behavior, defaults, and limits.
- [Technical article](templates/technical-article.md): explain a finding or argument.

Keep private source excerpts, private tracker links, credentials, and customer
data out of public text. Update corresponding English and Simplified Chinese
pages together; honor a one-language draft request and identify any translation
still needed. Use the same evidence for both languages. Writing does not itself
require a new product trial or authorize external publication.

For website work, follow [website maintenance](../../docs/site/README.md),
including `npm ci` and `npm run check` from `docs/site/` and inspection of affected
pages and language navigation. Check changed local links and whitespace. Report
actual checks and remaining gaps; distinguish build checks from product tests.
Reuse any publication authorization already given by the user.
