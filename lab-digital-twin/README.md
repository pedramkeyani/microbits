# Lab fault simulator

This is an offline prototype for diagnosing instrument faults from synthetic events. It does not connect to an instrument, run assay protocols, or execute either upstream package.

## Setup

```sh
git clone --single-branch --branch lab-digital-twin https://github.com/pedramkeyani/microbits.git
cd microbits
git submodule update --init
cd lab-digital-twin
```

The submodule step is optional for running the demo or tests. It downloads the Fordyce Lab public source at fixed commits and leaves the upstream repositories unchanged. The projects retain their original licenses. No private lab code, real logs, protocols, or credentials belong on this public branch.

| Source | Pinned commit | Role here |
| --- | --- | --- |
| [RunPack](https://github.com/FordyceLab/RunPack) | `77e1925891fc69d7e54cf0bebc8544768b304605` | Reference only |
| [AcqPack](https://github.com/FordyceLab/AcqPack) | `e8566d9644280549093c6ad1059004718b36f477` | Reference only |

## Run the demo and tests

- Open `lab_fault_simulator.html` directly in a browser. Run the nominal scenario, then compare the basic and guarded policies with **Run fault suite**. The original demo's equipment, values and thresholds are illustrative.
- With Node.js 20 or later, run `node --test trace-monitor.test.mjs`. No dependencies are needed.

## First diagnostic: command sent vs. position confirmed

`inspectTrace` consumes synthetic `command`, `ack`, `observation`, and `tick` records. A command ID correlates each record; timestamps are virtual milliseconds. An acknowledgment means the command was received. Confirmation requires a separate, fresh observation with a healthy sensor and a position inside the synthetic tolerance. The first failure is latched and recorded; later observations cannot clear it. An incomplete trace is reported as unconfirmed, not successful. The prototype emits a recommendation only. It has no actuation, alert delivery, or recovery side effects.

The next validation step is to replay a small, approved, redacted event trace to check whether the required observations and correlation IDs actually exist. Keep any real trace out of this public repository.
