# Task guide template

Use when a reader needs to perform an operation. Adapt this skeleton to the
existing guide. Replace brace placeholders, choose meaningful headings, and
remove unused sections before delivery. The instructions outside the fence
are author notes, not published content. Localize the finished page naturally.

```markdown
# {Task the reader wants to complete}

{What this achieves and how the reader will recognize success.}

## Before you start

{Applicable product execution entry, platform, and version; Agent details only
when the task concerns an Agent integration. Required installation,
permissions, and inputs. State any consequence that matters before execution.}

## {Perform the task}

1. {Action at the supported UI or CLI entry; identify values to replace.}
2. {Next action, with the observation needed to proceed.}
3. {Finish and inspect the resulting state.}

{Place the actual commands or configuration beside the step that uses them.}

## Check the result

{Expected observable result, how to inspect it, and what it establishes.
State the tested version/environment or label the example as unverified.}

## {Resolve a relevant failure}

{Recognizable symptom, supported check, and corrective action or help link.
Keep an unknown cause distinct from a confirmed diagnosis.}

## {Clean up or continue}

{Undo temporary test changes if needed, or link the next useful task.}
```

For a protection check, describe both the intended allowed operation and the
relevant denied operation when needed to establish the result. Use owned test
resources and synthetic data. A success message alone may not prove the file,
request, or setting reached the expected state. Link the canonical explanation
for limits that are not specific to these steps.
