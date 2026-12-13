# Lab fault simulator

This branch is the working area for a software-only simulator that demonstrates how a controller responds to equipment faults. It is separate from the MicroBits project on `main`.

## Resume in a fresh workspace

Prerequisites: Git to check out the branch and a modern web browser to run the standalone demo.

```sh
git clone --single-branch --branch lab-digital-twin https://github.com/pedramkeyani/microbits.git microbits-lab-simulator
cd microbits-lab-simulator
git status --short --branch
```

## Run the standalone demo

The earlier proof of concept was saved separately as `lab_fault_simulator.html`. It is not in this branch yet. If you have that file, open it directly in a browser. No dependency installation, server, or connected hardware is needed for the demo.

1. Run the normal scenario and confirm it completes.
2. Select a simulated fault and run both controller modes. Compare what each one reports.
3. Select **Run fault suite** to compare the scenarios together.

The demo uses synthetic inputs and does not run production instrument software. There is no integrated simulator or automated test suite on this branch yet.

## Before adding files

Keep this public branch limited to shareable code and synthetic fixtures. Do not commit credentials, unpublished protocols, or real instrument logs. Keep demo execution offline, and leave `main` unchanged.
