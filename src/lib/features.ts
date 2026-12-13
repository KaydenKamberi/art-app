// Feature studies (gross mode): one face part at a time, with a close-up photo and 3 tips.
export type FeatureStudy = {
  value: "teeth" | "eyebags" | "wrinkles" | "noses" | "necks";
  label: string;
  tag: string; // journal subject tag
  minutes: number;
  tips: string[];
  tutorialId?: string;
};

export const FEATURE_STUDIES: FeatureStudy[] = [
  { value: "teeth", label: "Teeth & gums", tag: "teeth", minutes: 10, tutorialId: "9GFcOaKXYyk", tips: [
    "Draw the gum line first; the teeth hang off it.",
    "No two teeth the same size or angle. Gaps and one gold tooth help.",
    "A shine dot on gums and teeth makes them look wet.",
  ] },
  { value: "eyebags", label: "Eye bags", tag: "eye bags", minutes: 10, tutorialId: "u6-bCgRmcko", tips: [
    "Bags are stacked half-moons under the eye. Draw 2–3 layers.",
    "Shade the bottom of each fold and leave a light ridge on top.",
    "Push the shadow: bruise purple or a sickly yellow.",
  ] },
  { value: "wrinkles", label: "Wrinkles", tag: "wrinkles", minutes: 10, tutorialId: "541fDUSf3M4", tips: [
    "Wrinkles run across the way the muscle pulls: forehead lines go sideways.",
    "Each wrinkle is a dark crease with a light ridge right next to it.",
    "Cluster them: crow's feet, smile lines, neck rings.",
  ] },
  { value: "noses", label: "Noses", tag: "noses", minutes: 10, tutorialId: "lb1WrQp2EAI", tips: [
    "Start with a wedge: bridge, ball and two wings.",
    "Nostrils are the darkest shapes. Place them first.",
    "Pores, a bump, a shine dot and a bead of sweat do the gross work.",
  ] },
  { value: "necks", label: "Necks", tag: "necks", minutes: 10, tutorialId: "TvN71bOfC1Q", tips: [
    "Two big cords run from behind the ear down to the notch between the collarbones.",
    "Stretch the neck and the cords and Adam's apple get louder.",
    "Veins are wobbly forking lines, slightly raised with a highlight.",
  ] },
];
