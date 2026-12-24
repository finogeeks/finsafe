---
pageType: article
---

<a id="putting-low-latency-to-the-test-finsafe-on-linux"></a>

# AI agent sandbox overhead: a Linux command benchmark

[中文](../../zh-CN/blog/linux-sandbox-performance.md) · [Technical blog](README.md)

<p class="blog-meta">Performance test · Linux · Report dated 2026-12-08</p>

An AI agent that launches a new sandbox for each command must wait for startup, execution and cleanup. We measured that command path on Linux with direct execution, FinSAFE and Docker in the same environment at 100, 500 and 1,000 concurrent calls. The results describe command-call overhead under those loads; complete Agent tasks and model inference were outside the benchmark.

For file operations at 1,000 concurrent calls, FinSAFE's median command duration was **4.34 seconds**, compared with **23.11 seconds** for Docker: a reduction of **81.2%**. CPU time and peak memory increase for the same workload were also **48.2%** and **88.7%** lower, respectively.

## What we measured

We chose two workloads. The first runs `/usr/bin/true` and exits immediately, keeping application work small so we can observe the cost of the execution path. The second performs file operations: each command creates 500 files of 4 KiB each, reads them back, renames and deletes them, and verifies the results.

Each FinSAFE call runs `finsafe run`; each Docker call runs `docker run --rm`. Docker's task image was cached before testing, so image downloads and builds are outside the timing window. Direct execution runs the same task as a reference baseline.

We measure from just before creating the calling process until the CLI returns, including startup, task execution and cleanup. Concurrency counts calls that have not yet returned. At 1,000 concurrent calls, durations include scheduling and waiting; overlap of the task bodies is a separate measurement.

## Empty commands: the cost of the execution path

At 100 concurrent calls, FinSAFE's median empty-command duration was **0.163 seconds**, compared with **1.682 seconds** for Docker. At 1,000 concurrent calls, the figures were **1.642 seconds** and **20.389 seconds**.

![Median empty-command duration at 100, 500 and 1,000 concurrent calls: FinSAFE takes 0.163, 0.721 and 1.642 seconds; Docker takes 1.682, 10.373 and 20.389 seconds. Direct execution is included as a baseline.](/benchmarks/linux-sandbox-true-en.svg)

Points show the median of three per-round median durations. Error bars span the minimum to maximum across those rounds. Both charts use the same zero-based vertical scale.

| Concurrent calls | Direct (s) | FinSAFE (s) | Docker (s) | Reduction vs Docker |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 0.022 | 0.163 | 1.682 | 90.3% |
| 500 | 0.133 | 0.721 | 10.373 | 93.0% |
| 1,000 | 0.326 | 1.642 | 20.389 | 91.9% |

The command itself does almost no work, making this a useful view of the combined startup, scheduling and cleanup cost. FinSAFE's median command duration was more than 90% lower than Docker's at all three tested concurrency levels.

## File operations: time to complete actual work

With file creation, reads and deletion added, FinSAFE still recorded a lower median duration at every tested concurrency level: **74.7%** lower at 100 calls, **81.3%** at 500 and **81.2%** at 1,000.

![Median file-operation duration at 100, 500 and 1,000 concurrent calls: FinSAFE takes 0.533, 2.348 and 4.341 seconds; Docker takes 2.113, 12.532 and 23.115 seconds. Direct execution is included as a baseline.](/benchmarks/linux-sandbox-files-en.svg)

| Concurrent calls | Direct (s) | FinSAFE (s) | Docker (s) | Reduction vs Docker |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 0.351 | 0.533 | 2.113 | 74.7% |
| 500 | 1.621 | 2.348 | 12.532 | 81.3% |
| 1,000 | 3.234 | 4.341 | 23.115 | 81.2% |

At 1,000 concurrent calls, direct execution took a median 3.23 seconds and FinSAFE took 4.34 seconds, a difference of about **1.11 seconds**. This is an end-to-end difference under that concurrent load; it does not establish a fixed per-launch sandbox overhead.

Slower calls also improved. At this concurrency level, command P95 fell from **35.46 seconds** with Docker to **6.14 seconds** with FinSAFE. Time for the entire batch of 1,000 commands to finish fell from **41.73 seconds** to **8.16 seconds**. Median duration, P95 and batch completion time describe typical calls, slower calls and the wait for the whole batch, respectively.

## Shorter waits with lower resource use

We also measured CPU and memory. For file operations at 1,000 concurrent calls:

| Metric | Docker | FinSAFE | Reduction |
| --- | ---: | ---: | ---: |
| Cumulative CPU time per batch | 238.08 CPU s | 123.23 CPU s | 48.2% |
| Peak memory increase | 11,725.4 MiB | 1,322.5 MiB | 88.7% |

CPU seconds represent cumulative processor time for the batch. Memory is the peak increase above usage before the run. For this workload, shorter command waits coincided with lower CPU time and memory use.

<a id="what-low-latency-means-in-this-test"></a>

## What the comparison covers

**For these Linux CLI calls, with a new execution environment for every command, FinSAFE returned results sooner than the tested Docker invocation at all three concurrency levels and for both workloads.** File-operation median durations were 74.7%–81.3% lower, extending the benefit to commands that perform actual work.

In this test, FinSAFE uses programs and dependencies already on the host, while Docker creates, runs and removes a new container. The measurements include the costs of each complete execution path. We did not attribute those costs to individual isolation mechanisms or compare execution inside reused, resident containers. The isolation configurations are listed below; performance measurements alone do not establish equivalent security.

## Configuration and statistics

| Item | Configuration or method |
| --- | --- |
| System and hardware | Ubuntu 24.04 ARM64, Linux 7.0.0-1021, cgroup v2; ARM Neoverse-V2, 16 vCPUs, 64 GiB configured memory |
| Test environment | All three backends share a dedicated privileged outer container on ext4; Docker uses a dedicated inner daemon. Overall quota: 16 CPUs, 56 GiB, no swap. SSD: 100 GiB, configured for 6,000 IOPS and 500 MiB/s |
| FinSAFE | 0.11.88 test build with a launch compatibility fix and seccomp configuration changes for Landlock initialization; full Landlock enforcement, seccomp enforce and cgroup. Successful calls were individually checked for no fallback and successful cgroup cleanup. This does not establish a retest of the released package with the same version |
| Docker | 29.1.3, overlay2; default seccomp, read-only root, `cap-drop=ALL`, `no-new-privileges`, host networking |
| Per-task quotas | Both FinSAFE and Docker: 1 CPU, 256 MiB, 64 PIDs. Direct execution inherits the overall quota |
| Rounds and inputs | One warm-up and three measured rounds per task, backend and concurrency level, rotating backend order. Task scripts, binary, image and collector versions are identical across concurrency levels |
| Statistics | Calculate median command duration and empirical P95 within each round, then take the median of the three per-round statistics. Error bars show round minima to maxima, not confidence intervals. Reductions use `100 × (1 − FinSAFE / Docker)` on unrounded values |
| Resource measurement | CPU: batch cgroup counter differences from timing runs, including the caller and runtime. Memory: reset kernel `memory.peak` minus pre-run `memory.current`, from separate resource runs; includes anonymous memory, cache and kernel memory |
| Source and scope | The December 8, 2026 FinSAFE vs Docker performance and resource report, v5.1; this page uses its measured 100 / 500 / 1,000-call results, with no new benchmark runs. GPU use, long-running services, model inference latency and deployment capacity for 50,000 employees were not tested |
