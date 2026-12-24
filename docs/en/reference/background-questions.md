---
pageType: reference
---

# AI safety basics: Agent permissions and sandbox boundaries

<a id="background-questions"></a>

[中文](../../zh-CN/reference/background-questions.md)

<a id="background-questions-ai-safety-agent-safety-and-sandboxes"></a>

AI safety addresses harm from model errors, outputs and misuse. When an Agent can use tools, also check who authorized its actions and which resources it can access. A sandbox limits those resources; it cannot judge whether an answer or business action is correct. See [Common questions](faq.md) for FinShield installation and product questions.

## AI safety

### What do AI safety, AI security and Agent safety cover? {#1-what-is-the-difference-between-ai-safety-ai-security-and-agent-safety}

A model giving an incorrect dose, an application losing data and an Agent deleting the wrong file are different problems. AI safety concerns harm to people or the environment from errors, harmful output or misuse. AI security concerns attacks on models, data and applications and the defenses against them. Agent safety asks who authorized an action, how damage can be limited and who can supervise the work once the system has tools. These concerns overlap when outside instructions lead to a dangerous action. A sandbox limits resource access. Accuracy, fairness and alignment with human intent need other checks.

[NIST's generative AI risk overview](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf) · [OWASP's Agent risk categories](https://genai.owasp.org/top-10-for-agentic-applications-2026/)

### Does a more capable model reduce risk? {#2-does-a-smarter-more-capable-model-necessarily-mean-a-safer-model}

A more capable model may understand a task better. It may also be better at writing programs, calling tools and completing long sequences of actions. With the same permissions, one mistake can affect more resources. When upgrading a model, check business performance and access separately. Which tasks can it complete? Which data can it reach? Which actions would still run after a mistaken decision? Results from an earlier model apply to the conditions under which it was tested.

[OpenAI's discussion of capability risks and safeguards](https://openai.com/index/updating-our-preparedness-framework/)

### What does runtime protection add after safety training? {#3-why-is-runtime-protection-needed-if-the-model-has-undergone-safety-training}

Training influences the next action a model chooses. File permissions determine whether that action can write to a particular directory. If the Agent misunderstands a task or writes incorrect code, the system should still enforce its write restrictions. External content, tool implementations and deployment settings change. Use training, tool authorization, file and network isolation, and checks of the actual result at those different points.

[Anthropic's OS-level sandbox design](https://www.anthropic.com/research/claude-code-sandboxing)

### How do injection, jailbreaking and a misunderstood request differ? {#4-how-do-prompt-injection-jailbreaking-and-ordinary-task-misunderstanding-differ}

Prompt injection introduces instructions through direct input, a webpage, email or a tool result to change the application’s intended behavior. Jailbreaking targets model safety restrictions. The two can overlap. An Agent that deletes material the user wanted to keep while clearing temporary files may simply have misunderstood. Whatever the cause, check the actual tool call, its permissions and which objects changed.

[OWASP's explanation of injection and jailbreaking](https://genai.owasp.org/llm2026/llm012026-prompt-injection/)

### How can an application limit harm if outside instructions influence the model? {#5-can-prompt-injection-be-completely-prevented-if-not-how-should-its-consequences-be-limited}

An Agent that reads public webpages does not also need cloud administrator credentials. Even with detection, training and user confirmation, design for an instruction getting through. Limit readable data, tool permissions and network destinations, and isolate untrusted programs. Check high-impact actions independently. APIs and business tools outside the sandbox need service-side limits against mistakes an authorized account could make on permitted resources.

[OpenAI's layered defenses](https://openai.com/safety/prompt-injections/) · [OWASP's mitigation guidance](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html)

### Who decides whether an AI system is fit for use? {#6-who-should-judge-ai-safety-model-providers-application-developers-users-or-independent-evaluators}

Model providers evaluate capabilities and known risks. Application developers check tools, authorization and data flows. The deployer decides which tasks and remaining risks are acceptable. Users express intent and inspect important results. Independent evaluators can add evidence. Record the version, environment, method and remaining risks, separate development from verification where practical, and review changes over time. A trial covers its tested scope. Certification also depends on the certifying body and scope.

[NIST AI RMF's roles and evaluation responsibilities](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf)

## Agent safety

### What changes when a model gets tools? {#7-why-do-the-security-risks-change-when-a-conversational-model-gains-tools}

A person normally has to act on a wrong answer before it affects the world. With files, a terminal, email or a business API, the model may change files, send messages, run programs or spend a budget directly. Even a working tool with valid authorization can cause damage through the wrong object, parameter or order of operations. Grant read, write, delete and send permissions by task, then inspect the effects at the target.

[OWASP on tool misuse](https://genai.owasp.org/agentic-applications-2026/asi02-tool-misuse-and-exploitation/)

### Does approval to summarize bills include deleting or sending them? {#8-does-authorizing-a-task-authorize-every-operation-that-might-help-complete-it}

A summary requires reading the specified bills. Deleting originals, reading another customer’s records or emailing the results requires additional authority. Express the scope through a read-only directory, permitted query objects and a time window. If the Agent identifies another useful operation, have an authorized person or policy process decide whether to expand the scope. The user may have far more access than this task needs.

[least privilege](https://csrc.nist.gov/glossary/term/least_privilege)

### Whose identity and permissions does an Agent use? {#9-should-an-agent-inherit-all-user-permissions-or-have-a-separate-restricted-execution-identity}

Generally give the executing process an identifiable, restricted identity and grant permissions by task or session. A process that only needs to organize files could otherwise inherit access to personal files, login tokens or administrator privileges. Manage the local process identity and remote account separately. Limit a token’s resources, operations and lifetime at the service, and record who delegated the work to whom.

[OWASP on identity and privilege abuse](https://genai.owasp.org/agentic-applications-2026/asi03-identity-and-privilege-abuse/)

### Can instructions in an email or webpage change what an Agent does? {#10-can-malicious-instructions-in-web-pages-email-or-repositories-make-an-agent-work-for-an-attacker}

They can. Someone who can change a page, message or repository the Agent will read may put apparent task instructions into that material without having the user’s account. Preserve the source and distinguish authorization from external task material. Give workflows that read it only the tools, data and outbound access they need. Training, filtering and confirmation can complement these limits. Whether a particular input was detected still needs evidence.

[OpenAI's prompt-injection explanation](https://openai.com/safety/prompt-injections/)

### Which actions call for a confirmation prompt? {#11-does-asking-for-confirmation-on-every-operation-protect-users-which-boundaries-cannot-be-removed-by-one-approval}

Let people inspect the object, parameters, impact and consequences before approval. For example, show the recipient or file that will change. A command name or the Agent’s explanation alone gives little to check. Frequent prompts also encourage habitual clicks. Prohibitions on data disclosure and access to protected credentials need independently enforced permissions. An ordinary Continue button has no authority to change organizational policy.

[OWASP on human–Agent trust exploitation](https://genai.owasp.org/agentic-applications-2026/asi09-human-agent-trust-exploitation/)

### Do restrictions follow an Agent into a script or child process? {#12-do-restrictions-remain-effective-when-an-agent-switches-tools-writes-scripts-or-launches-subprocesses}

Identify the process doing the work. A path check inside one file tool covers calls that pass through that tool. Operating-system rules can constrain processes and descendants inside the protected boundary. Check independent browsers, remote MCP servers and external tools separately. Use the same test material for the native file tool, a script and a child process, and compare what happened at the target.

[Anthropic's description of command, script and subprocess isolation](https://www.anthropic.com/research/claude-code-sandboxing)

### What should I check in MCP services, plugins and Skills? {#13-can-mcp-servers-plugins-skills-and-dependencies-become-attack-entry-points}

Tool descriptions and Skill text supply information to the model. Plugin and dependency code may execute directly, and remote services may receive data. Check origin, pinned version, update channel, permissions and data destinations. Observe actual behavior under limited permissions. Signatures and versions help trace provenance. Whether the component behaves safely depends on what it does.

[OWASP on agentic supply-chain vulnerabilities](https://genai.owasp.org/agentic-applications-2026/asi04-agentic-supply-chain-vulnerabilities/)

### Can permissions expand when Agents delegate work? {#14-can-permissions-expand-as-agents-delegate-work-to-one-another}

They can. Shared privileged tokens or an unchecked request to a more privileged Agent may authorize more work than the original task required. At each delegation, identify the requester, executor, target resource and authorization scope. Limit permissions passed downstream. A token-exchange record can describe the delegation chain. The service still has to enforce access when the operation runs.

[IETF OAuth token exchange and delegation semantics](https://www.rfc-editor.org/rfc/rfc8693.html)

### What does it take to stop work, investigate and recover? {#15-can-a-failing-agent-be-stopped-promptly-its-effects-investigated-and-losses-recovered}

Stopping future execution may also require handling dispatched jobs and revoking credentials. Investigation needs records of identities, authorization, tool calls and target effects. Recovery needs backups, version history or compensation supported by the business system. A remote job may continue after a local process stops. Data already sent and a completed transfer do not automatically come back. Rehearse recovery before deployment and identify irreversible effects.

[NIST incident-response and recovery recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)

## Sandbox

### What objects does a sandbox protect? {#16-what-does-a-sandbox-protect-the-host-data-other-applications-or-its-own-execution-environment}

Identify the host resources, files, devices and other processes to protect, including shared resources and exceptions. Some designs also isolate tasks or tenants. Windows AppContainer constrains access to devices, files, networks, processes and windows. Effective grants determine which resources remain accessible. A sandbox cannot judge whether a business operation is correct, and it does not automatically protect the program inside it from the host administrator.

[Microsoft's isolation documentation](https://learn.microsoft.com/en-us/windows/win32/secauthz/appcontainer-isolation)

### How do sandboxes, containers, virtual machines, command approval and tool permissions differ? {#17-how-do-sandboxes-containers-virtual-machines-command-approval-and-tool-permissions-differ}

A sandbox is an environment that restricts a program’s actions. Different technologies can implement one. Compare the layer that checks each operation and the shared resources that remain accessible. Several of these controls can work together.

| Approach | Main control | Important condition |
| --- | --- | --- |
| Sandbox | Resources and operations available during execution | Boundaries depend on implementation, policy and covered paths |
| Container | Process, filesystem and network views | Typical Linux containers share a kernel; privileges, mounts and host interfaces matter |
| Virtual machine | An environment with its own guest operating system | Shared directories, devices and management interfaces still provide access paths |
| Command approval | Whether a particular command may start | Approval does not constrain every subsequent action |
| Tool permissions | Available tools and allowed arguments | Underlying execution and remote-service permissions still need limits |

[Docker's architecture introduction](https://docs.docker.com/learn/content/what-is-a-container/)

### If one tool is restricted, is the whole execution path covered? {#18-does-the-sandbox-restrict-one-tool-or-the-agents-entire-execution-chain-what-lies-outside-it}

Trace a model’s requested call through the tool and its executing process or service to the resource. If only Shell execution is isolated, native file tools, browsers, remote MCP and cloud APIs need their own checks. Verify that child processes inherit the intended restrictions. For example, Anthropic’s Managed Agents distinguishes sandboxed command and file tools from service-side network tools and application-owned tools. Local restrictions cannot enforce remote account permissions.

[execution-boundary example](https://platform.claude.com/docs/en/managed-agents/secure-deployment-risks)

### What do read-only access, permitted destinations and PII detection each control? {#19-what-do-read-only-files-network-allowlists-and-pii-detection-each-address-why-are-they-not-interchangeable}

A read-only file remains readable. A destination list determines which services can be reached, and a permitted model may still receive sensitive text. PII detection recognizes particular content in supported fields. For one read-only file, check which bytes the tool could read, where the request went and what the receiver obtained. A warning may permit the original. A block policy calls for stopping the request. Redaction requires an effective rewrite.

[network and PII scope](../protection/network-pii.md)

### Can a process use an account without seeing its key? {#20-can-sandboxed-programs-read-or-use-the-users-keys-login-state-and-cloud-credentials}

Keys may be exposed through files, environment variables, tool results or signed-in profiles. Check whether the process can read the raw secret and whether it can use the account to request a service. One design keeps credentials outside the execution environment and has a proxy supply them for selected requests. Even if the workload never sees the original, restrict resources and operations at the issuing service and provide a way to revoke access.

[credential isolation and permissions](https://platform.claude.com/docs/en/managed-agents/secure-deployment#keep-credentials-in-vaults)

### Can harm occur while a program stays inside a sandbox? {#21-without-escaping-the-sandbox-could-an-agent-still-delete-the-wrong-files-leak-data-or-misuse-business-permissions}

Yes. Deleting the wrong file in a writable workspace, sending readable material to an allowed service, or deleting the wrong order through an authorized business tool can happen within existing permissions. A sandbox escape involves crossing the isolation boundary. Limit tool functions, data scope and remote account permissions to the business task, then apply separate controls to high-impact actions.

[OWASP's risk description](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/)

### Who can change security rules? {#22-who-can-change-security-rules-can-an-agent-bypass-them-by-requesting-access-switching-tools-or-editing-configuration}

An Agent can describe a blocked operation and request a resource. An authorized user or administrator makes the decision. Approving one action, allowing one execution outside a sandbox and changing long-term policy affect different objects and periods. Check whether the protected process can change control interfaces and whether the program stops or runs normally when protection is unavailable. Anthropic’s enterprise guidance distinguishes default exceptions from administrator-enforced sandbox settings. Inspect the rules for the selected entry.

[enterprise policy example](https://claude.com/resources/articles/enterprise-guide-to-securing-coding-agents)

### How do I compare safety, task usability and performance together? {#23-is-stricter-isolation-always-safer-how-can-security-task-usability-and-performance-be-evaluated-together}

Tightening a permission usually reduces the associated risk. Shared interfaces, credentials, implementation and operations also affect the result. Hold the host, Agent, model, tasks and configuration fixed. Check the effect of a restricted action, the deliverable from a permitted task and the cost of the same workload. Separate startup time, task duration and resource use. Retain failures and exceptions, then retest under the new conditions after an upgrade. A small sample answers only for its stated conditions.

[NIST's evaluation guidance](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf)

### How do I tell whether a denial actually stopped an operation? {#24-how-can-sandbox-effectiveness-be-demonstrated-is-a-denial-message-enough-or-must-final-effects-be-checked}

Establish that the program ran, its dependencies were ready, the target path was correct and the tool attempted the operation. Use an ordinary control, then check the permitted protected task and the restricted attempt. Inspect the file, device, process or receiver. Record the initial denial, what happened after approval and the final effect separately. Preserve the version, policy, entry point, approvals and tool return. If there is no observation of a specific API, report only the observed effect and the scope still open.

[evaluation methods and evidence requirements](https://github.com/finogeeks/finsafe/blob/f7f9c4194cf0188d8b9e9990551a04f124a62ee1/docs/en/reference/whitepaper.md)

> **Limits**
>
> The examples explain mechanisms. For a FinShield result, match the platform and execution entry in [Verification evidence](verification.md).
