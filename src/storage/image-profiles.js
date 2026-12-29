// Examples for the GM's review. Never applied implicitly to an existing world.
/** @type {Array<[string, number, number, number]>} */
const sizes = [
  ["avatar", 16, 512, 256],
  ["portrait", 16, 1024, 512],
  ["token", 16, 1024, 512],
  ["icon", 8, 256, 96],
  ["card", 24, 2048, 2048],
  ["handout", 24, 2048, 2048],
];
const imageProfiles = sizes.map(([field, sourceMiB, edge, outputKiB]) => ({
  field, family: "image", mode: "optimize",
  source: sourceMiB * 1024 ** 2, edge, output: outputKiB * 1024,
  stripMetadata: true, scale: "down",
  codecs: ["webp", "png", "jpeg"], quality: 0.72, qualities: [0.86, 0.80, 0.72],
}));

module.exports = {imageProfiles};
