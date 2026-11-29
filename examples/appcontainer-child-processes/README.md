# AppContainer child-process experiments

[简体中文](README-zh.md) · [Full article](../../docs/en/blog/appcontainer-child-processes.md)

Write and run the experiments before developing the article. This directory contains mechanism probes, evidence runners and nine released Agent component entry tests. The final FinShield 0.11.72 rerun on 2026-11-29 passed 29/29 mechanisms and 6/6 execution entries; see the full article. The [2026-11-28 record](EXPERIMENTS-2026-11-28.md) preserves native AC/MXC observations and an older FinShield preflight blocker, not the current rerun verdict. Complete model-task and desktop-window acceptance remain untested.

The dated observations in `agent-cases.json` preserve earlier runs, including failures before the final configuration update. For the final 29/29 mechanism and 6/6 execution-entry results, use the [companion experiment record](../../docs/en/reference/appcontainer-child-process-experiments.md).

## Run the ordinary-process baseline

On Windows, with Python 3.12+ and Node.js 24+, from the repository root:

```powershell
python examples/appcontainer-child-processes/run.py --list
python examples/appcontainer-child-processes/run.py --backend ordinary
```

The probes use standard libraries and require no package installation. PowerShell is resolved from PATH unless `--pwsh` supplies an absolute executable. Supply `--bash` only for the intended native Bash installation; the runner never silently replaces it with WSL. Missing optional runtimes produce explicit skips. Use `--python` and `--node` to pin executable paths.

## Released Agent components and diagnostics

`run_agents.py --lab C:/lab/ac-study --output C:/lab/ac-study/captures/agents-ordinary`
invokes real released implementations with synthetic input and no model calls.
Select `--backend` and a prepared `--launcher` for sandbox runs. It requires
prepared dependencies: scripts in `probes/`, Python/Node/Git/PowerShell below
`runtime/`, AgentScope/Hermes virtual environments at `agents-python/` and
`hermes-python/`, DSH NPM dependencies at `tools/node_modules/`, the extracted
official OpenCode/DSH Desktop releases at `tools/opencode-1.19.6/` and
`tools/dsh-desktop-0.2.2-rc.5/`, and `eslint-scope@8.4.0` at `tools/scope-tools/`.
It does not install packages or prepare permissions. Desktop uses the shipped
Electron and a declaration-extraction harness, not full desktop integration.

OpenCode additionally needs a synthetic `homes/opencode/opencode.json`: a local
MCP named `ac_fixture`, with the lab Python and `probes/mcp_fixture.py` command,
enabled with a 10000 ms timeout; the `build` agent uses a dummy local model and
permits the synthetic tool call. `debug agent --pure --tool bash` and `mcp list`
do not call the model. Do not reuse personal account configuration. The runner
isolates backend homes/caches and explicitly selects the lab's Git Bash.

`run_diagnostics.py --lab C:/lab/ac-study --output C:/lab/ac-study/captures/channels`
separates evaluated Node stdio/IPC from main-file loading and Python event-loop
initialization from pipe creation. Optional `--backend` and `--case` select
subsets. `python_channels.py` directly compares NUL, anonymous and global/LOCAL
named pipes. The MXC adapter's `--allow-host-loopback` records whether the explicit
loopback configuration is accepted. These diagnostic results do not replace
actual Agent or task acceptance.

Run selected cases while diagnosing a problem:

```powershell
python examples/appcontainer-child-processes/run.py --case python.asyncio-exec --case node.fork-ipc
python -m unittest discover -s examples/appcontainer-child-processes -p test_runner.py -v
```

There are 30 mechanism cases: 18 Python and 12 Node.js cases. Every case runs in a fresh process. Coverage includes:

| Group | Cases |
| --- | --- |
| Python process creation | `Popen` with pipe, merged stderr, inherit and ignore; asyncio exec and Shell |
| Python communication | Bidirectional stdin/stdout and EOF; repeated chunks; 256 KiB output |
| Python workers and nesting | Windows-style multiprocessing spawn; cmd, PowerShell and explicitly selected Bash; Python → Node |
| Python failures | Missing executable, expected exit 7, bounded timeout and explicit direct-child cancellation |
| Node process creation | spawn pipe/inherit/ignore; exec; execFile; fork with IPC request/reply |
| Node communication | Bidirectional stdin/stdout and EOF; repeated chunks; 256 KiB output; Node → Python |
| Node failures | Missing executable and expected exit 7 |

A passing negative case means the expected error or exit was observed. It does not mean the command itself succeeded. The stream cases currently verify chunk content, not real-time arrival latency. The inherit/ignore cases check exit status; they do not claim captured-output verification.

## Reuse the probes with independently prepared sandboxes

Prepare each native AC, MXC or FinShield launch configuration separately, using that installed release's documented interface. Runtime access, resource grants, working directory, temporary files, console settings and environment propagation must be explicit. This runner does not install products, change ACLs, grant permissions or implement a sandbox.

Copy [launcher.example.json](launcher.example.json) to an untracked location and replace its fields with the verified launcher command. `argv` is a JSON argument array, never a shell command string. Its final standalone `{command}` element is replaced by the probe's executable and arguments. There is no automatic ordinary-process fallback.

```powershell
python examples/appcontainer-child-processes/run.py --backend mxc --launcher C:/lab/mxc-launcher.json
python examples/appcontainer-child-processes/run.py --backend native-ac --launcher C:/lab/native-ac-launcher.json
python examples/appcontainer-child-processes/run.py --backend finshield --launcher C:/lab/finshield-launcher.json
```

The example file deliberately refuses to run unchanged. The launcher must preserve stdout/stderr and the probe's exit code, wait for completion and forward the `AC_PROBE_*` runtime paths used by cross-runtime and Shell cases. Its version field is **declared metadata**, to accompany separately retained version-command evidence; it is not automatic installation verification. Confirm MXC's actual AC tier rather than assuming every Windows backend is AC. Backends without that tier are outside this experiment configuration.

## Evidence and its limits

The runner creates a new `results/<UTC timestamp>-<backend>-<random>/` directory. Existing output directories are rejected. Each run retains:

- `report.json`: exact commands/cwd, host and runtime observations, source SHA-256 values, per-case events and outcomes, and all nine actual-Agent statuses.
- `<case>.stdout.bin` / `<case>.stderr.bin`: original output bytes, including errors. The report parses only the probe's JSON events and does not dump the inherited environment.
- Separate functionality, process identity and resource-boundary statuses. Resource access tests and the full presentation task start as `not-tested`.

[windows_identity.py](windows_identity.py) queries `TokenIsAppContainer` and membership in any Job. The host samples reported PIDs while they are alive; short-lived Python children also report their own token queries. Children briefly pause to make host observation more likely. Original host and self observations remain separate, and unavailable queries remain unknown. A Job membership flag does not identify the sandbox Job or prove particular limits. The harness does not assign a new Job.

For the ordinary baseline, the expected AppContainer flag is false; the other three labels expect true. A backend label cannot substitute for the token result. Missing, conflicting or mismatched identity observations make the run exit nonzero, independently of functionality. The runner also exits nonzero for failing, timed-out, unlaunched or inconclusive cases. Explicit skips remain visible and never establish complete coverage. Silence or a pass event followed by a failed exit cannot become a passing probe.

The watchdog targets only the launched PID and its descendants on Windows, with no process-name matching. Timeout/cancel probes reap their direct child, whose sleep is bounded. **Sandbox-wide descendant reclamation, denied working directories, file permission boundaries, network behavior, full Agent tasks and the presentation task still require separate experiments.** The experiment record separately scopes the nine component-entry observations. Generated raw evidence is ignored and may contain transient local-service tokens; do not publish it directly.

## Develop the article from the code

1. Establish the ordinary baseline, then run the same probes in native AC and retain original failures.
2. Trace each failure through the runtime API, channel setup, child initialization and termination. Explain the relevant code next to the observation.
3. Repeat in the pinned Microsoft MXC AC configuration, recording successes as well as gaps.
4. Explain the verified public FinShield handling for each demonstrated failure, then repeat the same probes.
5. Exercise every actual Agent entry point in [agent-cases.json](agent-cases.json), then the presentation workflow and resource/lifecycle tests. Mechanism mappings are starting points for diagnosis, not replicas of the full products.
6. Write the article around short executable excerpts: API call, what each important argument does, expected event sequence, observed error, cause, compatibility handling and repeated result. Link the complete script and raw evidence alongside each excerpt.

For example, use the `async_capture()` function to explain `create_subprocess_exec`, `DEVNULL`, separate pipes and `communicate`; compare it with `capture()` and Node's `collect()`/`fork-ipc` paths. Explain why process creation, complete output, protocol replies, exit and token identity need independent observations. Keep the six-section article structure and all nine Agent cases from the outline.

## Primary references

- [Python 3.12 subprocess](https://docs.python.org/3.12/library/subprocess.html), [asyncio subprocesses](https://docs.python.org/3.12/library/asyncio-subprocess.html), [multiprocessing](https://docs.python.org/3.12/library/multiprocessing.html).
- [Node.js 24 child_process](https://nodejs.org/docs/latest-v24.x/api/child_process.html).
- [GetTokenInformation](https://learn.microsoft.com/en-us/windows/win32/api/securitybaseapi/nf-securitybaseapi-gettokeninformation), [TOKEN_INFORMATION_CLASS](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ne-winnt-token_information_class), [IsProcessInJob](https://learn.microsoft.com/en-us/windows/win32/api/jobapi/nf-jobapi-isprocessinjob).
- [Microsoft MXC](https://github.com/microsoft/mxc); pinned Agent source references are retained in the inventory and article outline.
