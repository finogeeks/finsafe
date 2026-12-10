# Capability explanation template

Use when a reader needs to understand what one feature does or choose a
setting. Describe a product control and an Agent integration on separate pages.
Replace brace placeholders and remove unused sections and these author notes
before delivery. Localize the finished page.

Limits: 1200 English words or 2000 Chinese characters, and 5 hedge phrases.

```markdown
---
pageType: capability
---

# {Reader's question about the capability}

{Direct answer in one or two sentences.}

Applies to FinShield {version} on {platforms or entries this page covers}.

## What is protected by default

| Access | Default | Change it with |
| --- | --- | --- |
| {File writes, file reads, network, and so on} | {What happens now, stated directly} | {Setting, command, or "Cannot be changed in this entry"} |

## What is not protected

- {Process, tool, or path outside the boundary, stated directly.}
- {Operation that still succeeds.}

## How it works

{The mechanism at the level needed for a decision. Connect it to an action the
reader can observe.}

## Change a setting

{Decision criteria, then a link to the task guide that owns the steps.}

> **Limits**
>
> - {Condition, and what the reader does about it. Three items at most.}
>
> Test details: [{record page}]({link}).
```

Use one table for one entry. Do not add platforms to fill a table. When a
default is not known for a platform, leave that platform out of this page and
add the gap to the record page. Use plain values in cells: "Allowed",
"Blocked", "Not available in this release".
