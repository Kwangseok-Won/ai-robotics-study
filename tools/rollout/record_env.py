# /// script
# requires-python = ">=3.10,<3.15"
# dependencies = ["gymnasium[mujoco]==1.4.0", "mujoco==3.17.0", "numpy==2.4.6"]
# ///
"""Record InvertedPendulum-v5 for the tests of packages/kinematics.

From the repository root:
    uv run tools/rollout/record_env.py > packages/kinematics/fixtures/inverted-pendulum.json
"""

import json

import gymnasium
import numpy as np

env = gymnasium.make("InvertedPendulum-v5")
pole = env.unwrapped.model.body("pole").id
cart = env.unwrapped.model.body("cart").id


def push_left(_):
    return -1.0


def nothing(_):
    return 0.0


def with_the_lean(seen):
    return 10 * seen[1]


def with_the_rates(seen):
    return 10 * seen[1] + 2 * seen[3] + seen[0] + seen[2]


def episode(policy):
    seen, _ = env.reset(seed=0)
    first = seen.tolist()
    actions, seen_after, total = [], [], 0.0
    while True:
        action = float(np.clip(policy(seen), -3, 3))
        seen, reward, terminated, truncated, _ = env.step(np.array([action]))
        actions.append(action)
        seen_after.append(seen.tolist())
        total += reward
        if terminated or truncated:
            break
    # A thousand states are too many to keep: the first 30 and the last one will do.
    return {
        "steps": len(actions),
        "return": total,
        "terminated": bool(terminated),
        "truncated": bool(truncated),
        "first": first,
        "actions": actions[:30],
        "observations": seen_after[:30],
        "last": seen_after[-1],
    }


record = {
    "gymnasium": gymnasium.__version__,
    "cartMass": env.unwrapped.model.body_mass[cart],
    "poleMass": env.unwrapped.model.body_mass[pole],
    "poleInertia": env.unwrapped.model.body_inertia[pole][0],
    "secondsPerStep": env.unwrapped.dt,
    "limit": env.spec.max_episode_steps,
    "nothing": episode(nothing),
    "pushLeft": episode(push_left),
    "withTheLean": episode(with_the_lean),
    "withTheRates": episode(with_the_rates),
}
print(json.dumps(record, separators=(",", ":")))
