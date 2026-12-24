---
name: finsafe-write-docs
description: >-
  Writes, revises, and translates public FinSAFE / FinShield quickstarts, task
  guides, capability explanations, reference pages, and technical articles that
  a reader can use on the first reading. Use for documentation outlines, drafts,
  edits, and bilingual updates; use finsafe-report-bug for bug reports.
---

# Write documentation a reader can use

A page is good when a person who has not used the product reads it once and
can do the task or answer the question. A page that passes the build checks
but fails that person is not finished.

Use words a person would use when explaining the subject to a colleague.
Removing an artificial tone means improving meaning and rhythm, not adding
slang, deliberate mistakes, or invented personal experience.

Read [AGENTS.md](../../AGENTS.md) and the existing page before editing. The
style principles draw on Agent Safety Arena's article and report writing skills.

## Before you write

Complete these four steps first. If you cannot complete one, stop and tell the
requester what is missing.

1. **Name the reader's question and its source.** The source is a public issue,
   a support question, a site search term, or a request from the documentation
   owner. Record it in the pull request. Do not create a page only because a
   topic list has a gap.
2. **Choose one page type** from the table below. A page that needs two types
   becomes two pages.
3. **Do the task yourself** when the page is a quickstart or a task guide. Run
   every step on a real machine with the release the page names. Paste the
   actual commands and output, and take screenshots from that run. If you cannot
   do the run, ask the requester for a person who can, and write from their
   recorded output. Do not write steps from other documents, source code, or
   release notes alone.
4. **Find the page that owns the answer** and its language counterpart. If your
   change puts that page over its limit, cut or split the page first.

Match the requested stage and scope. Give an outline when asked for one; edit
one chapter when asked for that chapter. Preserve approved arguments and
examples outside a requested light edit.

## Page types and limits

| Type | The reader wants to | Template | English words | Chinese characters | Hedge phrases |
| --- | --- | --- | --- | --- | --- |
| `quickstart` | See the product work for the first time | [Quickstart](templates/quickstart.md) | 400 | 700 | 2 |
| `task` | Complete one operation | [Task guide](templates/task-guide.md) | 900 | 1500 | 3 |
| `capability` | Understand one feature, its defaults and its limits | [Capability explanation](templates/capability-explanation.md) | 1200 | 2000 | 5 |
| `reference` | Look up a command, field, or error | [Reference](templates/reference.md) | No limit | No limit | 3 |
| `article` | Follow a finding or an argument | [Technical article](templates/technical-article.md) | 1800 | 3000 | 6 |
| `record` | Check what was tested, where, and when | Existing record pages | No limit | No limit | No limit |

A new or rewritten page declares its type in frontmatter:

```markdown
---
pageType: task
---
```

`npm run check` requires a valid type for every published Markdown source and
fails a page that is over its limits. Imported shared documents can declare
their type in the website manifest; see [website maintenance](../../docs/site/README.md).
When a page is over its limit, cut it or split it. Do not change the type to get
a larger limit.

A hedge phrase qualifies a claim without telling the reader what to do. The
check counts phrases such as “does not establish”, “does not prove”, “alone
does not”, “unverified”, “不能证明”, “不代表”, and “未验证”. The full list is in
`docs/site/readability.mjs`. Code blocks are not counted.

## Say the point early

Answer the reader's question in one sentence before drafting. Use that answer
to choose the title, opening, and material worth keeping. A guide names the
task and expected result. An article gives the reader a specific question,
finding, or argument to follow.

Start where the useful information starts. Cut broad openings about the age
of AI, the importance of security, or the rapid development of technology unless
that context is itself the subject. Avoid paragraphs that only announce what
later paragraphs will discuss.

## Put the explanation in an order that makes sense

Order material by what the reader needs next, rather than by the order in which
it was discovered. Explain a term before relying on it. Put a prerequisite
before its step, and show the reason that connects an observation to a conclusion.

Give each paragraph one main point and develop it with the necessary explanation
or example. Start a new paragraph when the point changes, not after every
sentence. Read the headings in order: they should show how the explanation
progresses, without repeating the same conclusion.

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
the action and consequence, then return to the argument. Explain technical
mechanisms through the operations they affect; link deeper internals when they
do not help this reader.

For instructions, name the entry point, the action, values to replace, and what
the reader should see next. Show the expected output under each command that
prints something. Do not make the reader reconstruct a missing step from
screenshots, raw commands, or vague phrases such as “configure as needed.”

## Review every article for SEO and GEO

Use [seo-geo-review](../seo-geo-review/SKILL.md) every time you write, revise,
or translate a public article, including drafts and minor edits in English or
Simplified Chinese. This is a required part of writing an article even when
the requester does not mention search discovery.

After checking the factual draft and before Humanizer review, complete the
skill's five review checks. Confirm target non-branded queries, run its page
inspector, audit the five reader sub-questions, verify proposed edits against
the evidence, and define the measurement plan. Identify unavailable SERP,
Search Console, or index data explicitly and complete the remaining checks.

Record all six sections of the skill's required output in the PR or handoff.
Keep review records out of the article. Preserve effective wording when the
review finds no useful changes, and record that result. If later edits change
the title, opening, headings, answers, or scope, recheck the affected findings
before marking the article complete.

## Review language with Humanizer

Use [humanizer](../humanizer/SKILL.md) on every new or revised public page,
including both English and Simplified Chinese. Apply it after checking facts,
then compare the result with the evidence and the language counterpart. Its
project rules preserve technical meaning, protection limits, exact quotations,
code, links and approved structure, including TL;DR or takeaways.

Reviewing a page does not require changing effective wording. Keep the tone
appropriate to the page type and record the reviewed scope and result in the PR.
Humanizer owns the reusable language patterns; the documentation-specific
examples below supplement it.

These patterns are specific to this documentation. Remove them from guides:

| Pattern | Write this |
| --- | --- |
| “A protected status does not establish network restrictions.” | “The plugin does not restrict network access.” |
| “A field, a release and a test are separate facts.” | Delete it, or give the one fact the reader needs. |
| “This page adds no new product trial.” | Delete it. Do not write about the document. |
| “Reviewed on December 7 for #128.” | Delete it. Review history belongs in Git and the pull request. |
| “Check the effective configuration as appropriate.” | Name the file or screen, and what the reader looks for. |

## Keep test records out of guides

A guide tells the reader what to do and what happens. A record tells what was
tested. Quickstarts, task guides, capability explanations, and reference pages
are guides.

- **State behavior directly, for the current release.** Say what the product
  does and does not do.
- **State where the page applies once.** Put one line under the title, such as
  “Tested with FinShield 0.11.87 on Windows 11 x64.” Do not repeat versions in
  each paragraph.
- **Use one Limits box.** It has at most three items. Each item names a
  condition and what the reader does about it, and the box links to the record
  page. Write it as a blockquote, as in this wording example:

  ```markdown
  > **Limits**
  >
  > - If `finsafe probe` reports `landlock: no`, files that your policy does
  >   not list stay readable. Use a kernel with Landlock before you rely on
  >   deny rules.
  >
  > Test details: [Linux verification record](../reference/linux-verification-2026-12-03.md).
  ```

- **Put test details in a record page** under `docs/<locale>/reference/`. Test
  dates, host builds, hashes, digests, failed runs, version comparisons, and
  lists of untested combinations belong there. Link to the record; do not copy
  it into the guide.
- **Do not publish a step that you could not confirm.** Test it, or leave it
  out and add the gap to the record page. A qualifier does not make an untested
  step useful.
- **Do not claim more than the records show.** When a limit changes what the
  reader must do, it goes in the Limits box.

A product control and an Agent integration are different subjects. File rules,
network policy, and resource limits are product controls. Which processes of an
Agent run inside the boundary is an integration fact. Describe each on its own
page, and do not use a result for one as a result for the other.

Record pages and articles need exact evidence. Give the platform, version,
entry point, and settings behind a result. Keep each example faithful to its
record: actor, action, object, approval if relevant, and outcome. Do not combine
separate trials into one story. Label hypothetical examples. Place a public
source near the claim it supports. Unknown is not the same as unsupported.

## Finish

End when the reader's question has been answered. A guide reaches an observable
result or a useful next step. An article reaches a supported judgment. Do not
add a fresh thesis, repeat all the headings, or append a generic checklist.

Revise meaning before polishing words. Check whether the main answer is clear,
each paragraph advances it, and the examples support it. Then cut repetition.
For each deletion, check that the reader still has the reason, condition, or
step needed.

A page is done when all of these are true:

1. For an article, SEO/GEO review is complete for the current text, with all
   six required output sections and any missing inputs recorded in the PR or
   handoff.
2. Humanizer review and the subsequent comparison of technical meaning are
   complete, with the scope and result recorded in the PR.
3. `npm ci` and `npm run check` pass in `docs/site/`, including the limits for
   the page type.
4. A person has passed the reader test, and the pull request records it.
   - **Quickstart or task guide:** a person who has not done this task follows
     the page on their own machine with no help. Record the person's role, the
     time taken, and each place where they stopped or asked a question. Correct
     those places. Repeat the test if the person could not finish.
   - **Other types:** a person reads the page once and states the answer to
     the reader's question. Record whether the answer was correct.
5. The English and Simplified Chinese pages are updated together.

Open the pull request as ready for review unless the requester asks for a draft.

## Translate

Preserve meaning and strength of claim while using natural sentence order in
each language. Compare titles, openings, examples, limits, and endings. Preserve
actors, actions, versions, and outcomes. Keep commands, keys, errors, and
original quotations exact; identify translated quotations. Honor a one-language
draft request and identify the translation still needed.

## Repository use

Keep private source excerpts, private tracker links, credentials, and customer
data out of public text. Use the same records for both languages.

For website work, follow [website maintenance](../../docs/site/README.md). Inspect
the affected pages and language navigation in the built site. Check changed
local links and whitespace. Report the actual checks, the reader test, and the
remaining gaps; distinguish build checks from product tests. Reuse any
publication authorization already given by the user.
