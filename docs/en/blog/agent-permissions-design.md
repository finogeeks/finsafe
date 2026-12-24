---
pageType: article
---

<a id="how-should-agent-permissions-be-designed"></a>

# AI agent permissions: when to allow, ask or deny

[中文](../../zh-CN/blog/agent-permissions-design.md)

<p class="blog-meta">Design perspective · Zero trust</p>

AI agent permissions should define the action, affected resources and approval scope before execution. Use allow, ask and deny rules for runtime decisions, then enforce resource limits in the sandbox. Input filtering helps handle untrusted content; business systems still own their action permissions.

## 1. Start with zero trust

A model can misunderstand a task or be misled by external content. Design the Agent's permission system to keep working in either case.

When a user delegates a task to an Agent, the authorization covers that task. Asking it to analyze a business does not authorize it to change the business. Asking for recommendations does not authorize it to make commitments on the organization's behalf. As models become more capable, these distinctions need to be explicit.

Zero trust offers a useful starting point. NIST states that assets and accounts should receive no implicit trust based solely on their location or ownership. Access to resources requires authentication and authorization. An Agent therefore gains no automatic right of access just because a user starts it or an organization deploys it internally. [NIST, *Zero Trust Architecture*](https://csrc.nist.gov/pubs/sp/800/207/final)

In a short post on Agent security, Thomas LJ argues that prompt-injection filtering cannot serve as a security boundary on its own. He proposes input filtering, runtime permission checks, and sandbox isolation as three layers of protection. I think this is a useful distinction. Input filtering can miss an attack, so the model's subsequent actions still need constraints. [Thomas LJ's post](https://x.com/thmslj/status/2123085537754157375)

```mermaid
flowchart LR
    A["Input filtering<br/>External influence"] --> B["Runtime permission checks<br/>Action authorization"]
    B --> C["Sandbox isolation<br/>Resource access"]
```

*Figure 1. Conceptual layers of protection, each with a distinct responsibility. Figure 2 expands runtime permission checks.*

## 2. Layer one, input filtering

An Agent needs external information to work. Documents, web pages, and messages can supply useful facts, but they can also contain instructions that try to change the task. The system needs to distinguish where content comes from and whether its source has authority to give those instructions.

A document can help an Agent understand a business. Its author gains no right to authorize actions on the user's behalf. Input filtering helps identify such risks and reduce the chance that external content misleads the Agent.

Filtering can miss malicious content, so finding no problem is not enough to allow an action. Even if the model accepts a harmful instruction, its proposed action still needs to pass the next check.

## 3. Layer two, runtime permission checks

At execution time, the system needs to decide whether to allow, ask, or deny, based on the authorization already in place. The model can explain its reasoning, but a persuasive explanation does not grant permission.

Thomas LJ's database example is direct. Reading, writing, and exporting data have different consequences. A broad grant of database access cannot express those differences.

| Action | Example policy |
|---|---|
| Read data | Allow |
| Write data | Require human approval |
| Change the schema or export data | Deny |

Here, "ask" means pausing before execution and obtaining approval from someone accountable for the decision. In the comments on the post, kim points out that who approves matters as much as what gets approved. He recommends naming an accountable approver for each action type and auditing a sample of approvals. Otherwise, asking can become a rubber stamp. [Comments on the original post](https://x.com/thmslj/status/2123085537754157375)

Approval has a cost. Frequent prompts can train users to click through mechanically. Without the business context or a clear view of the consequences, they also struggle to make informed decisions. OWASP also notes that approval fatigue weakens reviewer judgment when requests are frequent. [OWASP on prompt-injection risks](https://genai.owasp.org/llm2026/llm012026-prompt-injection/)

Actions already covered by explicit authorization should proceed under the rules. Actions that expand access, change established boundaries, or have substantial consequences need approval requirements suited to the business risk. Users need to see the proposed action, the objects it affects, and the scope and duration of their approval. Repeatedly asking the same question cannot fill a gap in permission design.

After a user approves, the system remains responsible for enforcing that authorization. An action awaiting approval must wait. An approved action must stay within the approved scope. If these limits still depend on the model choosing to comply, the confirmation prompt has left execution unconstrained.

```mermaid
flowchart TD
    A[Proposed action] --> B{Authorization rules}
    B -->|Allow| E[Execute within approved scope]
    B -->|Ask| C[Pause and show the action and scope]
    B -->|Deny| F[Do not execute]
    C --> D{Accountable approver's decision}
    D -->|Approve| E
    D -->|Reject| F
```

*Figure 2. Conceptual authorization flow. Allow, ask, and deny follow established rules. Approval covers the action and scope shown. Execution remains subject to sandbox constraints.*

## 4. Layer three, sandbox isolation

Runtime permission checks need to identify actions and interpret rules. Those steps can also go wrong. Sandbox isolation further limits the resources a program can reach, making the execution environment responsible for enforcing part of the constraints.

Accepting a task does not confer all the organization's authority. Companies limit which information and systems employees and partners can access. Agents need a defined scope too. Resources outside the task should stay restricted even when they share a device or belong to the same organization.

An Agent can plan independently and carry out several steps in succession, but extending the work must not automatically expand its permissions. If it misunderstands the task, resource access must still follow the established restrictions.

## 5. Make the layers work together, and verify them

A common mistake is to treat the presence of one layer as proof of overall security. Input filtering can miss malicious content. An action can be allowed inside a sandbox and still be inappropriate for the business. The design should state what each layer is responsible for and whether other constraints keep working when one layer misses a problem.

Acceptance should look beyond whether the Agent completed a task or refused one dangerous request. A completed task can involve unauthorized actions. A refusal can simply reflect a correct model judgment on that occasion. Check separately that legitimate work succeeds, unauthorized actions are denied, and restrictions remain effective when the execution method changes.

When something goes wrong, the organization should be able to establish what the user approved, what the system allowed, and what actually happened. Without that relationship, even extensive records can make it hard to assign responsibility or improve the rules.

Ask the same question of every Agent connected to business operations. **When it is misled and attempts an unauthorized action, who stops it? What evidence do you have?**

## 6. finshield, zero-trust infrastructure for Agents

We position finshield as zero-trust infrastructure for Agents. We focus on whether user authorization governs actual execution, particularly when the model makes a mistake. Execution constraints therefore need to operate independently of the model's own judgment.

finshield applies configured runtime constraints to supported Agent execution processes and their tools. Agents can work independently within their authorized scope, leaving users to focus on decisions that need their attention. Defining resource boundaries and enforcing the rules can reduce repeated questions caused by unclear permissions. When further authorization is needed, someone accountable should make the decision.

Outgoing information needs controls alongside resource access. On configured request paths, finshield can record supported model interactions and warn, ask, or block sensitive text according to policy. Organizations can address the relevant risks before transmission and review the recorded interactions and handling results afterward. [finshield product overview](../overview/README.md)

Business systems remain responsible for their own action permissions and approval responsibilities. finshield works alongside those mechanisms to constrain Agent execution and the information flows connected to it. Coverage depends on the platform, configuration, and integration. As organizations delegate more work to Agents, we want them to retain control over which permissions they grant and how those permissions are used.
