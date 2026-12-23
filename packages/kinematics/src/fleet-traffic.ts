/**
 * Robots that tell each other where they are over Wi-Fi: how long the radio needs for their
 * messages, and what Castillo-Sánchez et al. measured with 5 to 25 Raspberry Pi 3B+ boards
 * ("Swarm Robot Communications in ROS 2: An Experimental Study", IEEE Access 12, 2024, CC BY
 * 4.0, doi:10.1109/ACCESS.2024.3470254). Robot to robot, Tables 4, 5 and 6.
 */

/** Position messages of one robot in a second, and the bytes of one message (p. 142938). */
export const PER_SECOND = 20
export const BYTES = 750

/** To each robot in turn, or once for all of them at the default or at the full speed. */
export type Way = "each" | "all, slow" | "all, fast"

/** Mbit/s of a robot, the fastest coding of these boards at 2.4 GHz (p. 142941). */
const FAST = 54
/**
 * Mbit/s with which the access point passes the messages on. By default it sends messages for
 * everyone with the coding that the paper calls CCK1, read here as 1 Mbit/s.
 */
const PASSED_ON: Record<Way, number> = {
  each: FAST,
  "all, slow": 1,
  "all, fast": FAST,
}

export type Measured = { robots: number; milliseconds: number; lost: number }

export const MEASURED: Record<Way, readonly Measured[]> = {
  each: [
    { robots: 5, milliseconds: 5.594, lost: 0.002 },
    { robots: 10, milliseconds: 15.7, lost: 0.01 },
    { robots: 15, milliseconds: 585.1, lost: 18.98 },
    { robots: 20, milliseconds: 1309, lost: 82.93 },
    { robots: 25, milliseconds: 1019, lost: 94.98 },
  ],
  "all, slow": [
    { robots: 5, milliseconds: 2333, lost: 37.58 },
    { robots: 10, milliseconds: 2866, lost: 56.29 },
    { robots: 15, milliseconds: 3266, lost: 81.7 },
    { robots: 20, milliseconds: 4547, lost: 88.94 },
    { robots: 25, milliseconds: 3930, lost: 90.69 },
  ],
  "all, fast": [
    { robots: 5, milliseconds: 76.85, lost: 1.042 },
    { robots: 10, milliseconds: 73.74, lost: 1.224 },
    { robots: 15, milliseconds: 75.91, lost: 1.064 },
    { robots: 20, milliseconds: 78.42, lost: 1.585 },
    { robots: 25, milliseconds: 87.84, lost: 5.942 },
  ],
}

/** Copies of the position messages that leave the robots, each time all of them report. */
export const copies = (robots: number, way: Way) =>
  way === "each" ? robots * (robots - 1) : robots

/**
 * Seconds that the radio needs for the messages of one second. A message goes from a robot to
 * the access point and from there to the other robots, so it takes the radio twice (p. 142941).
 * Headers, acknowledgements and pauses come on top.
 */
export const airtime = (robots: number, way: Way) =>
  ((copies(robots, way) * PER_SECOND * BYTES * 8) / 1e6) *
  (1 / FAST + 1 / PASSED_ON[way])

/** Above this airtime the experiment lost more than a tenth of the messages. */
export const CROWDED = 0.5
