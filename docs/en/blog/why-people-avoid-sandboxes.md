---
pageType: article
---

# Why don't people like using sandboxes?

[中文](../../zh-CN/blog/why-people-avoid-sandboxes.md)

![A developer puts project files in a separate workspace and keeps personal material outside](/blog/why-people-avoid-sandboxes-cover.png)

I recently came across a [Reddit discussion](https://www.reddit.com/r/ClaudeCode/comments/1xp5c6f/how_come_so_few_people_seems_to_bother_sandboxing/). The author was new to development and used a coding assistant for scripts and automation at work. IT installed it without an extra sandbox, leaving it able to reach the work files and shared folders accessible to the author. At home, they used a Linux virtual machine but disliked its startup time and resource use. Why did so few people sandbox their AI tools?

It made me think of DSH (DeepSeek Harness) and desktop assistants such as WorkBuddy. If an Agent needs to edit one project, run a few scripts or organize some files, must it also have access to other projects, personal material and shared drives? Are people comfortable with that exposure? Some replies relied on backups, others trusted dangerous-command checks, and some had tried isolation only to find that maintaining it became another job.

## 1. Nothing has gone wrong, so people give Agents more freedom

One commenter argued that serious accidental deletion was rare and existing command checks were enough. Another said the assistant stopped to ask before dangerous deletions. Others pushed back: classifiers can miss a command, and instructions in project memory provide no enforcement guarantee. [Replies](https://www.reddit.com/r/ClaudeCode/comments/1xp5c6f/comment/19s7pxtmjprib/)

After months of useful work without a serious incident, a request to stop and configure a sandbox invites an obvious question: is it necessary? The risk has yet to materialize, while permission prompts, failed connections and blocked tools need attention today. When work piles up, it is easy to choose whatever gets the Agent running.

## 2. There are backups; restore it later

One commenter supported isolation but pointed out that a replaceable machine, version control and regular backups made damage manageable. The author replied that they also cared about what the assistant could see. They wanted a workspace of its own, with everything they had not supplied left alone. [Replies](https://www.reddit.com/r/ClaudeCode/comments/1xp5c6f/comment/19s7phxwncvpe/) They were weighing different losses: recovery time on one side, access to personal files and other projects on the other.

A machine with a few experiments may be easy to rebuild. A work computer also connects to shared drives, business accounts and cloud services. Git can recover committed code and backups can restore files, but information already sent cannot be recalled. Permission decisions need to cover what the Agent can see as well as what happens after a deletion.

## 3. Isolation makes sense until it gets in the way

One user spent days setting up Docker, read-only mounts and VS Code dev containers in WSL. They later explained that connecting and configuring the tools took most of the effort. [Reply](https://www.reddit.com/r/ClaudeCode/comments/1xp5c6f/comment/19s7vfes7pymb/) Moving a working project into a container means reconnecting compilers, caches, databases and local services. When a task stalls, someone has to determine whether the code, environment or sandbox caused it.

Another user wanted AI to organize local files and handle system tasks; putting it in a separate VM made that harder. [Reply](https://www.reddit.com/r/ClaudeCode/comments/1xp5c6f/comment/19s7ptrf95yf4/) DSH coding tasks and WorkBuddy desktop tasks pose similar choices. Editing code, sorting downloads and analyzing business files need different permissions. When restrictions obstruct ordinary work, users look for ways around them. Security advice does not finish today's task for them.

## 4. Who keeps maintaining it?

Hulto had configured sandboxes for several Agents, then spent about five months handling developers' requests for path exceptions and explaining why some permissions could not be granted. They still considered isolation worthwhile for businesses. [Reply](https://www.reddit.com/r/ClaudeCode/comments/1xp5c6f/comment/19s7uylpq5zsx/) Another engineer implementing isolation faced a colleague's question: if larger companies ran Agents directly, why should their team maintain another internal tool? They supported the work but struggled to show when it would pay off. [Reply](https://www.reddit.com/r/ClaudeCode/comments/1xp5c6f/comment/19s87uklc0z9g/)

An individual can configure one computer. A business must handle changing needs: which directories a new project requires, who approves exceptions, whether restrictions survive upgrades and who helps blocked developers. Installation costs are easy to count. The continuing investment in people and time is harder to estimate.

## 5. You can rebuild a VM, but not undo everything on a shared drive

Armannss focused on the shared folders. A VM may be disposable, but access to the original shared drives and authenticated services can still affect outside data. Snapshots cannot undo remote changes or information disclosure. They suggested testing restrictions with dummy files and test services rather than asking the model whether it had access. [Reply](https://www.reddit.com/r/ClaudeCode/comments/1xp5c6f/comment/19s8bq5yyzs00/)

After enabling a sandbox, check which files the Agent can read, accounts it can use and services it can reach. A promise from the model does not restrict access. Check through the actual Shell, tool interfaces and accounts to find which requests are rejected.

```mermaid
flowchart LR
    A[Agent] -->|Requests access| B{Permission check}
    B -->|Authorized: allow| C[Authorized resource]
    B -->|Unauthorized: deny| D[Unauthorized resource]
    classDef agent fill:#e2efec,stroke:#486e68,color:#203d38,stroke-width:2px
    classDef check fill:#fff2cc,stroke:#aa8641,color:#5a421f,stroke-width:2px
    classDef allowed fill:#e8f1e6,stroke:#678364,color:#304c2d,stroke-width:2px
    classDef denied fill:#f6e8e1,stroke:#a66d57,color:#674032,stroke-width:2px
    class A agent
    class B check
    class C allowed
    class D denied
```

## 6. Why not use the built-in sandbox?

Some thought the author was making things unnecessarily difficult: why not enable the assistant's own sandbox? One reply described controls for writable directories, network access and protected credential files. [Reply](https://www.reddit.com/r/ClaudeCode/comments/1xp5c6f/comment/19s7qjsollkzl/) That is a natural response. If protection is already available, why install more software and configure another environment?

Other replies described gaps. Hulto said default settings protected some common key locations while sensitive project configuration could still be read and sent out. [Reply](https://www.reddit.com/r/ClaudeCode/comments/1xp5c6f/comment/19s7uylpq5zsx/) Another user found that built-in file tools, MCP services and hooks were outside the same Bash sandbox. [Reply](https://www.reddit.com/r/ClaudeCode/comments/1xp5c6f/comment/19s9s2orls0hu/) Users thought the whole assistant was confined, while only some of its operations were restricted.

The evaluations in [Safety Arena](https://safety.finaios.ai/agents/dsh/) give a more direct result: DSH's safety score is zero. The reassurance of having a built-in sandbox was not reflected in the evaluation results. For anyone preparing to hand an Agent their files, accounts and working environment, that result deserves attention.

## 7. Use FinShield to control where an Agent can operate

Another commenter described setting an outer boundary and then allowing operations within it. After that, tasks rarely stopped for permission prompts. [Reply](https://www.reddit.com/r/ClaudeCode/comments/1xp5c6f/comment/19s84g3iexls0/) They used a sandbox to help the Agent work continuously, too. This comes close to the author's original request: give the assistant a workspace where it can work freely and keep other material outside.

In building FinShield, we also have to account for the work people need to do. Coding assistants call local tools and desktop assistants read business files; users cannot rebuild their environment for every task. FinShield uses native operating-system isolation to constrain file operations and network access. A project can be writable, reference material read-only, and unrelated personal directories outside the authorized scope. The task and its permissions can be defined together.

Once a file has been read, its destination matters. FinShield can restrict service access and apply policy to sensitive content detected on controlled outbound paths. System changes and resource use are constrained according to platform capabilities. It also tells the Agent about permission requirements so it can adjust its approach. After a denial, we want it to understand the reason and continue with authorized work, with less troubleshooting for the user.

Businesses also need people to maintain those permissions. FinShield provides managed policies and audit capabilities, recording task execution, network access and policy processing so IT can diagnose problems and adjust settings. Whether the assistant is DSH, WorkBuddy or another Agent, users should be able to see its scope and understand a denial. When IT updates a policy, execution records help identify affected tasks and permissions that need another decision.
