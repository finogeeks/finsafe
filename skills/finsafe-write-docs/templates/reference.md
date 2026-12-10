# Reference template

Use when a reader needs to look up a command, a configuration field, or an
error message. A reference page is complete and uniform: every entry has the
same parts in the same order. Generate it from the product where possible, for
example from `finsafe help` or a bundled configuration file. Replace brace
placeholders and remove these author notes before delivery.

Limits: no word limit, and 3 hedge phrases.

```markdown
---
pageType: reference
---

# {What this page lists}

{One sentence: what the entries are and where they are used.}

Generated from FinShield {version} on {platform}.

## {Command, field, or error text}

{One sentence: what it does or what it means.}

| Item | Value |
| --- | --- |
| {Syntax, type, or cause} | {Exact text} |
| Default | {Value} |
| Platforms | {Where it is available} |

{Shortest example that works.}
```

Keep procedures in task guides and reasons in capability pages; link to them.
List entries in a stable order, such as the order of the help output. For an
error index, use the exact error text as the heading, then give the cause and
one action.
