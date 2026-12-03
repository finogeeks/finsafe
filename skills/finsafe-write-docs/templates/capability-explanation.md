# Capability explanation template

Use when a reader needs to understand what a feature does or choose a setting.
Adapt the dimensions to the question; do not add unrelated platforms to fill a
table. Replace brace placeholders and remove unused sections before delivery.
The instructions outside the fence are author notes. Localize the finished page.
Product capability tables do not need an Agent dimension unless the capability
claim depends on that integration. Describe integration defaults separately.
Use deterministic programs or synthetic workloads for product checks; verify
Agent process/request coverage separately when making an integration claim.

```markdown
# {Reader's capability question}

{Direct answer, applicable product entry, and the main condition on that answer.}

## {What applies to your environment}

| Environment / entry | Default behavior | Available change and prerequisite | Evidence / guide |
| --- | --- | --- | --- |
| {Platform, product version, execution mode and relevant host conditions} | {Actual default or explicit unknown} | {Supported configuration entry or availability limit} | {Public source and verification scope} |

## {How the protection or feature works}

{Explain the boundary or mechanism at the level needed for a user decision.
Connect it to an observable action or consequence.}

## {What remains possible}

{Important exceptions and limits. Explain what an enabled indicator or a
successful check does and does not establish for this capability.}

## {Choose or change a setting}

{Decision criteria, supported entry, and link to the canonical task guide.
Keep full procedures in the guide that owns them.}

## {Check your environment}

{Observable checks or a verification-guide link, with version and evidence scope.}
```

A feature's availability and the strength of its evidence are separate fields.
Use explicit text such as "not supported by this entry," "not available in this
release," or "not verified in this environment" when that is what the source
establishes. Do not use one checkmark for all three. If several claims in a row
have different sources or limits, split the row or qualify each claim.
