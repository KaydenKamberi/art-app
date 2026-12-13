// Hand-picked tutorial videos (YouTube IDs). Edit this list to add or remove videos.

export type TutorialCategory = "gesture" | "portrait" | "shading" | "features";

export type Tutorial = {
  id: string; // YouTube video ID
  title: string;
  creator: string;
  category: TutorialCategory;
  why: string; // one line on why it's here
};

export const TUTORIAL_CATEGORIES: { value: TutorialCategory; label: string }[] = [
  { value: "gesture", label: "Gesture drawing" },
  { value: "portrait", label: "Drawing the head" },
  { value: "shading", label: "Block-in & shadows" },
  { value: "features", label: "Caricature & face features" },
];

export const TUTORIALS: Tutorial[] = [
  { id: "tL4M5Jhkz1A", title: "Caricature 101: How to Exaggerate", creator: "Proko (Court Jones)", category: "features",
    why: "What to push and why: exaggerate how a face differs from average." },
  { id: "9GFcOaKXYyk", title: "How to Draw a Smile with Teeth", creator: "RapidFireArt", category: "features",
    why: "Gum line, then one tooth at a time. Then make them crooked." },
  { id: "u6-bCgRmcko", title: "How to Draw Eyes: Structure", creator: "Proko", category: "features",
    why: "The eyeball and lids underneath, so your eye bags sit in the right place." },
  { id: "541fDUSf3M4", title: "How to Draw Age Without Wrinkles", creator: "Proko", category: "features",
    why: "Sagging fat and showing bone: makes wrinkles look like they belong." },
  { id: "TvN71bOfC1Q", title: "How to Draw the Neck: Anatomy for Artists", creator: "Proko", category: "features",
    why: "The two big neck cords you'll be stretching and veining." },
  { id: "nWZZ3SFmDS8", title: "How to Draw a Nose: Anatomy and Structure", creator: "Proko", category: "features",
    why: "Bridge, ball and wings: the parts you'll be pushing in caricatures." },
  { id: "lb1WrQp2EAI", title: "How to Draw a Nose: Step by Step", creator: "Proko", category: "features",
    why: "A full nose from block-in to shading. Then make it grosser." },
  { id: "74HR59yFZ7Y", title: "How to Draw Gesture", creator: "Proko", category: "gesture",
    why: "The classic intro: what gesture is and how to capture a pose fast." },
  { id: "tSyGOZjTs5A", title: "The 16 Line Gesture Method", creator: "Proko", category: "gesture",
    why: "Curves through head, spine, pelvis and limbs instead of outlines." },
  { id: "c_0xzTOAjs0", title: "The Easy Way to Draw Hard Poses", creator: "Proko", category: "gesture",
    why: "Finding the flow in tricky, foreshortened poses." },
  { id: "1EPNYWeEf1U", title: "How to Draw the Head from Any Angle", creator: "Proko", category: "portrait",
    why: "The Loomis method: a simple structure for the head before any shading." },
  { id: "wAOldLWIDSM", title: "Quickly Draw Heads with the Loomis Method", creator: "Proko", category: "portrait",
    why: "Faster, looser Loomis heads from different angles." },
  { id: "ZDUqCEzERr4", title: "Draw with Dorian #3: Portrait Block-In", creator: "Dorian Iten", category: "shading",
    why: "A pencil portrait from photo reference, starting with an accurate block-in." },
  { id: "kbAd8LPFrn0", title: "Realistic Portrait: Shadow Blocking for Beginners", creator: "ZonVas", category: "shading",
    why: "Block in the big shadow shapes first, the same idea as your method." },
  { id: "th3O6TYIrsk", title: "How to Block In Shadow Shapes in Portrait Drawing", creator: "ZonVas", category: "shading",
    why: "Closest to Edan's TikTok: map the big shadow shapes and fill them in as one mass." },
  { id: "eU4OOn8DwFE", title: "Using Straight-Line Block-in to Draw Complex Shapes", creator: "YouTube", category: "shading",
    why: "The \"envelope\" method: straight lines around the whole shape before any curves." },
  { id: "I7m63EV9Ftw", title: "How to Draw Portraits: The Block-In (Lesson 2 of 4)", creator: "Justin Maas", category: "shading",
    why: "A professional artist's full block-in: proportions and framework before detail." },
  { id: "vMr6eimcolc", title: "How to Shade Basic Forms", creator: "The Virtual Instructor", category: "shading",
    why: "Light, core shadow and cast shadow on simple shapes, then apply it to faces." },
];

export const tutorialThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const tutorialUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
// youtube-nocookie: no tracking cookies until the video is played.
export const tutorialEmbed = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;

export function tutorialsFor(category: TutorialCategory) {
  return TUTORIALS.filter((t) => t.category === category);
}
