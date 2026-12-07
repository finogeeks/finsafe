# PII delivery evidence for issue #126

Read the [English report](../../docs/en/reference/pii-delivery-2026-12-07.md) or
[Chinese report](../../docs/zh-CN/reference/pii-delivery-2026-12-07.md) before
interpreting these files. No complete-Agent, HTTPS or product-retention acceptance
is claimed. Product execution stopped at the user's request.

| File | Purpose |
| --- | --- |
| [results-2026-12-07.json](results-2026-12-07.json) | Public-safe selected event excerpts, exact synthetic input, original capture hashes and separately attributed native-window observations for D01–D10 |
| [fixtures.json](fixtures.json) | **Unexecuted** user/tool and format controls; expected sample-regex behavior is source review, not product acceptance |
| [probe_demo.py](probe_demo.py) | Collects one request using the running demo page's HTTP interface; does not answer native dialogs or inspect a real Agent |
| [SHA256SUMS](SHA256SUMS) | Hashes of these public artifacts; does not attest installed-product provenance |

Raw captures remain outside tracked files. The ledger is a derived publication:
it omits redundant copies of payloads in final result objects, retains the exact
prepared/received event objects, and includes each original event-file hash for
correlation. No private log, account identifier, credential or private source is
needed. Screenshot bytes were not saved as a public artifact; native-window
observations are operator/tool observations, separately labeled.

The ten numbered trials are not ten successes or an accuracy sample. D04–D07
and D10 retain unresolved decisions. D03/D09 retain the demo's `block`/`rejected`
statuses and missing `received` events, but delivery verdict is `indeterminate`
and conformance is `unresolved`: neither an after-trial ordinary control nor an
independent receiver record was captured. The demo receiver is not an independent
observer. These action statuses do not establish delivery prevention.

For a future authorized reproduction, use an installed Windows release that
advertises `demo inspector` in `help`, record its version/hash, and start it with
`finsafe demo inspector`. Select the printed loopback origin. For example:

```powershell
python .\probe_demo.py --url http://127.0.0.1:PORT --trial CONTROL --action block --text 'FS126-CONTROL Hello, FinShield.' --output C:\YourCapture\CONTROL
```

Replace `PORT` and the output path. The output directory must not already exist.
An `approval_required` request opens a real native confirmation window; use it
only when a person has explicitly requested that test. Allow time to observe
the actual decision and correlate receipt. The collector's 240-second socket
timeout is **not** an approval timeout or its acceptance test. Stop the demo
with Ctrl+C after preserving results. Do not alter global trust or permissions
to make a failed request pass.
