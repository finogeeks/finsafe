# Task guide template

Use when a reader needs to perform one operation. Write it from your own run:
paste the commands you ran and the output you saw. Replace brace placeholders,
choose meaningful headings, and remove unused sections and these author notes
before delivery. Localize the finished page naturally.

Limits: 900 English words or 1500 Chinese characters, and 3 hedge phrases.

```markdown
---
pageType: task
---

# {Task the reader wants to complete}

{What this achieves and what the reader sees when it has worked.}

Tested with FinShield {version} on {operating system and architecture}{, with
{Agent} {version} when the task concerns an Agent integration}.

## Before you start

- {Required installation, permission, or input, and how to confirm it.}
- {Any consequence that matters before execution, such as a restart.}

## {Perform the task}

1. {Action at the UI or CLI entry. Identify each value to replace.}

   {The command or configuration for this step.}

   {The output or screen the reader sees before the next step.}

2. {Next action.}
3. {Final action.}

## Check the result

{One allowed operation and one blocked operation, with the commands and the
actual output of each. Use owned test files and synthetic data.}

## If it does not work

| You see | Do this |
| --- | --- |
| {Exact error text or screen state} | {One action, or a link for help} |

> **Limits**
>
> - {Condition, and what the reader does about it. Three items at most.}
>
> Test details: [{record page}]({link}).

## Next

- [{Next useful task, or how to undo this one}]({link})
```

One guide covers one platform and one entry. If the steps differ between
platforms, write one guide for each. Put the reason for a behavior in the
capability page and link to it. Put test dates, host builds, and failed runs in
the record page.
