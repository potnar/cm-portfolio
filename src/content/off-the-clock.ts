// Hobby data from the owner's Strava, approved for the site on 2026-12-21.
// Only summaries and profiles: no GPS coordinates, which would show where
// rides start and end.

/** Warsaw Marathon, 2026-09-27: mean speed in m/s for each of 40 equal
    stretches of the 42.2 km course. The dips are walking breaks. */
export const marathon = {
  date: "September 2026",
  distanceKm: 42.2,
  /** 5:08:49. Hidden unless showTime is on: the owner runs as an amateur and
      the story is finishing, not the time. */
  time: "5:08:49",
  showTime: false,
  speeds: [
    2.7, 2.573, 2.813, 2.733, 2.673, 2.407, 2.52, 2.64, 2.473, 2.547, 2.6, 2.76,
    2.307, 2.26, 2.667, 2.413, 2.367, 2.807, 2.3, 1.913, 1.927, 2.52, 2.273,
    2.753, 1.787, 2, 2.287, 1.807, 2.493, 2.74, 2.127, 2.02, 2.2, 2.153, 2.34,
    2.42, 2.5, 2.593, 2.06, 2.39,
  ],
};

/** The longest ride, 2026-05-01: 142.1 km with 352 m of climbing. Altitude in
    metres, sampled at 120 even points along the ride. */
export const longestRide = {
  date: "May 2026",
  distanceKm: 142,
  climbM: 352,
  rides: 155,
  bike: "Canyon Grizl 6",
  altitude: [
    101.4, 102, 106.2, 106, 104.2, 99, 97.4, 86.8, 76.4, 77.2, 77.4, 78.6, 80.4,
    78.6, 80.8, 76.6, 79, 78.6, 77.6, 77.2, 76.6, 76.6, 74, 75.2, 74.2, 75.2,
    75.2, 76.2, 75.8, 77.8, 75.6, 81, 84, 99, 99.6, 102.8, 102.8, 101.6, 104.2,
    110.4, 110.4, 94.8, 81.4, 78.2, 76.8, 78.4, 78.2, 81.2, 85, 104.2, 105.8,
    107.4, 106, 113, 108.2, 108.4, 108, 110.2, 105.8, 99.4, 103.6, 101.6, 105.4,
    106.4, 98.8, 98, 97.6, 98.4, 90.8, 88.8, 84.4, 85.6, 85.8, 88.4, 93, 92.4,
    91, 93.6, 94.8, 94.6, 95, 99.2, 105, 100.6, 100.4, 97, 98, 97.6, 95.8, 98.2,
    100, 94, 99, 97.8, 101.2, 100.2, 99.8, 101.6, 105.2, 110.4, 113.6, 114.4,
    110.2, 115.2, 120, 123.4, 128.2, 132.2, 131.8, 123.4, 127, 123.2, 125.2,
    122.8, 124.6, 129.8, 131.2, 133, 141.4, 139.8,
  ],
};
