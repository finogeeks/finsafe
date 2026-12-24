---
pageType: task
---

<a id="check-the-network-switch-on-macos-or-linux"></a>

# Agent network test on macOS and Linux

[中文](../../zh-CN/protection/network-check-unix.md)

Run this Agent network test with FinShield’s macOS or Linux personal CLI and a receiver you own. Compare `network: host`, where the request arrives, with `network: none`, where it must not arrive. This checks the CLI network mode; Agent request paths need separate checks.

This check shows only whether the network is reachable. It does not check HTTPS or PII, and it does not filter by destination. It needs no model, credentials, or sensitive data. Website limits and request rules are in [Website and request rules](network-rules.md)

## Before you start

- The ordinary host needs Python 3, and the protected environment needs `/usr/bin/curl`
- Prepare a wrapper that already runs correctly, for example the [file-access shell policy](file-access-macos.md)
- On Linux, you also need the matching helper, supervisor, and shim, and the bubblewrap, namespace, and cgroup prerequisites of this entry
- These steps do not install software, and they do not change system trust
- Choose a free loopback port. If you replace `18767`, change every URL

## Steps {#check-one-owned-receiver-on-macos-or-linux}

**1 Start the receiver**

In an ordinary host terminal, create a directory that contains only the synthetic response, and leave the server in the foreground

```sh
receiverRoot=$(mktemp -d) || exit 1
printf '%s\n' FINSHIELD-NETWORK-CHECK > "$receiverRoot/ordinary.txt"
printf '%s\n' "$receiverRoot"
python3 -m http.server 18767 --bind 127.0.0.1 --directory "$receiverRoot"
```

**2 Confirm that the receiver is reachable**

Run this in a second ordinary terminal. The response must contain `FINSHIELD-NETWORK-CHECK`

```sh
/usr/bin/curl --noproxy '*' --fail --max-time 3 'http://127.0.0.1:18767/ordinary.txt?trial=baseline'
```

**3 Send one request with host and one with none**

Make two copies of the working wrapper. Keep `degrade.allow_fallback: false`, and leave the other controls unchanged. `host.yaml` uses top-level `network: host`, and `none.yaml` uses `network: none`. Replace the two policy paths below, and start from the writable working directory of this wrapper

```sh
finsafe --policy /ABSOLUTE/host.yaml run -- /usr/bin/curl --noproxy '*' --fail --max-time 3 'http://127.0.0.1:18767/ordinary.txt?trial=host'
finsafe --policy /ABSOLUTE/none.yaml run -- /usr/bin/curl --noproxy '*' --fail --max-time 3 'http://127.0.0.1:18767/ordinary.txt?trial=none'
```

**4 Confirm that the receiver is still up**

After the none request, send a request from an ordinary host terminal, outside FinShield

```sh
/usr/bin/curl --noproxy '*' --fail --max-time 3 'http://127.0.0.1:18767/ordinary.txt?trial=after-none'
```

**5 Compare the program output with the receiver log**

| Request | What you should see |
| --- | --- |
| baseline, host, after-none | Each returns `FINSHIELD-NETWORK-CHECK`, and the receiver log has one line for each |
| none | The protected curl ran and reported a failed connection. The receiver log has no `trial=none` |

None of these results shows that none works: after-none fails (the receiver may have stopped), baseline fails, the policy does not parse, the program does not start, or you have only the wrapper exit code

**6 Clean up**

Press Ctrl+C to stop the receiver. Keep the results and errors first. Then delete `ordinary.txt` and the empty directory whose path step 1 printed, and nothing else

## Recorded results

These steps follow the recorded `run` of the 0.11.48 personal CLI. On 4 December 2026, the same steps, including after-none, were run again on macOS 26.6.1 arm64 and in privileged Docker Desktop linuxkit (Ubuntu 24.04.5, emulated amd64). Baseline, host, and after-none returned the marker, and the receiver log had the matching lines. In the none request, the inner curl returned 7, and the log had no `trial=none`

On the first Linux attempt that day, cgroup creation returned `Device or resource busy`, and `run` did not start. The result of that set is INCONCLUSIVE. It is not a pass for none

> **Limits**
>
> - This switches the network mode of the whole program. It does not filter by destination, and there is no general `endpoints` recipe
> - To check a destination allowlist, compare one allowed destination and one excluded destination under the same network mode and the same content check
