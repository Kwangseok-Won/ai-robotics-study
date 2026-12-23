# /// script
# requires-python = ">=3.10,<3.15"
# dependencies = ["mujoco==3.17.0", "numpy==2.4.6"]
# ///
"""Time batches of humanoid rollouts with one, five and twelve threads.

The model is the one that MuJoCo's rollout tutorial benchmarks. It starts in its squat and
lies on the floor after 2 s, so every step solves contacts. Each rollout takes 40 steps,
like the plans of the legged robot in arXiv:2409.10469.

    uv run tools/rollout/speed.py [humanoid.xml]

Plug a laptop in first: on battery the same work took two to four times as long.
"""

import copy
import ctypes
import os
import statistics
import sys
import time

import mujoco
import numpy as np
from mujoco import rollout

MODEL = "C:/opt/usr/mujoco/model/humanoid/humanoid.xml"
STEPS = 40
BATCHES = [8, 15, 30, 60, 120, 240]
THREADS = [1, 5, 12]
# Go through the table several times, so that a busy moment does not spoil one cell.
PASSES = 5
SECONDS = 1.0


def run_at_full_speed():
    """Windows slows down programs without a visible window. Ask it not to."""
    if os.name != "nt":
        return
    kernel = ctypes.WinDLL("kernel32")
    kernel.GetCurrentProcess.restype = ctypes.c_void_p
    # PROCESS_POWER_THROTTLING_STATE: version 1, control execution speed, switch it off.
    state = (ctypes.c_ulong * 3)(1, 1, 0)
    kernel.SetProcessInformation(
        ctypes.c_void_p(kernel.GetCurrentProcess()), 4, state, ctypes.sizeof(state)
    )


def main():
    run_at_full_speed()
    path = sys.argv[1] if len(sys.argv) > 1 else MODEL
    model = mujoco.MjModel.from_xml_path(path)
    data = mujoco.MjData(model)
    mujoco.mj_resetDataKeyframe(model, data, 0)
    while data.time < 2:
        mujoco.mj_step(model, data)
    full = mujoco.mjtState.mjSTATE_FULLPHYSICS
    start = np.empty(mujoco.mj_stateSize(model, full))
    mujoco.mj_getState(model, data, start, full)
    noise = np.random.default_rng(0)
    controls = [0.1 * noise.normal(size=(n, STEPS, model.nu)) for n in BATCHES]

    times = {(count, threads): [] for count in BATCHES for threads in THREADS}
    for _ in range(PASSES):
        for threads in THREADS:
            copies = [copy.copy(data) for _ in range(threads)]
            with rollout.Rollout(nthread=threads) as pool:
                for count, control in zip(BATCHES, controls):
                    end = time.perf_counter() + SECONDS
                    while time.perf_counter() < end:
                        begin = time.perf_counter()
                        pool.rollout(model, copies, start, control)
                        times[count, threads].append(time.perf_counter() - begin)

    print(f"MuJoCo {mujoco.__version__}, {model.nv} degrees of freedom,", end=" ")
    print(f"{data.ncon} contacts, {STEPS} steps per rollout")
    print("Median time in ms")
    print("rollouts" + "".join(f"{n:4d} thread{'s' if n > 1 else ' '}" for n in THREADS))
    for count in BATCHES:
        row = [1000 * statistics.median(times[count, n]) for n in THREADS]
        print(f"{count:8d}" + "".join(f"{ms:12.1f}" for ms in row))


main()
