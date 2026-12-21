# /// script
# requires-python = ">=3.12,<3.15"
# dependencies = ["numpy==2.4.6", "osqp==1.1.3", "scipy==1.17.0"]
# ///
"""Run with uv run tools/osqp/verify.py. Units are degrees per move."""

import numpy as np
import osqp
from scipy import sparse


def solve(limit: float, hard: bool):
    # The objective passed to OSQP omits the constant 64.
    P = sparse.csc_matrix([[10.0, 4.0], [4.0, 8.0]])
    q = np.array([24.0, 16.0])
    A = np.eye(2)
    lower = np.full(2, -limit)
    upper = np.full(2, limit)
    if hard:
        # Make the last error 4 + a + b exactly zero.
        A = np.vstack([A, [1.0, 1.0]])
        lower = np.append(lower, -4.0)
        upper = np.append(upper, -4.0)

    solver = osqp.OSQP()
    solver.setup(
        P=P,
        q=q,
        A=sparse.csc_matrix(A),
        l=lower,
        u=upper,
        verbose=False,
        rho=4.0,
        rho_is_vec=False,  # Use the same penalty on every constraint row.
        sigma=1.0,
        alpha=1.0,
        scaling=0,
        adaptive_rho=False,
        eps_abs=1e-9,
        eps_rel=1e-9,
    )
    return solver.solve(raise_error=False)


def main():
    print("mode    U       a       b      J")
    for hard in (False, True):
        for limit in (1.0, 1.5, 2.0, 2.5, 3.0):
            result = solve(limit, hard)
            label = f"{'hard' if hard else 'soft'}  {limit:.1f}"
            status = result.info.status
            if status == "primal infeasible" and hard and 2 * limit < 4:
                print(f"{label}  {status}")
                continue
            if status != "solved":
                raise RuntimeError(f"{label}  {status}")

            a, b = result.x
            terminal = 4 + a + b
            cost = 16 + 2 * a**2 + (4 + a) ** 2 + 2 * b**2 + 2 * terminal**2
            assert max(abs(a), abs(b)) <= limit + 1e-7
            assert not hard or abs(terminal) < 1e-7
            assert abs(cost - (result.info.obj_val + 64)) < 1e-7
            print(f"{label}  {a:6.3f}  {b:6.3f}  {cost:5.2f}")


if __name__ == "__main__":
    main()
