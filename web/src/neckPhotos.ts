// Pixel coordinates in the cropped Harmony 1.1 photographs. Wires run from
// the nut to fret eleven. String endpoints run left to right across each crop.
// Each high/low pair gives the vertical position of an outer string at the left and right edges.
export const neckPhotos = {
  Electric: {
    image: "studio-electric.jpg",
    width: 537,
    height: 140,
    wires: [25, 88, 145, 199, 249, 298, 342, 385, 426, 464, 500, 534],
    high: [12, 13],
    low: [97, 121],
  },
  Acoustic: {
    image: "studio-acoustic.jpg",
    width: 555,
    height: 109,
    wires: [28, 96, 158, 214, 268, 318, 365, 407, 447, 485, 520, 552],
    high: [18, 18],
    low: [81, 93],
  },
} as const;
