import { StepSession, type StepConfig } from "@/components/step-session";

export const metadata = { title: "Caricature practice · Sketch Practice" };

const CARICATURE: StepConfig = {
  storageKey: "caricature-session-v1",
  category: "caricature",
  practiceType: "caricature",
  steps: [
    { title: "Simple shapes", minutes: 3, tip: "Head, jaw and neck as boxes and eggs. No details yet." },
    { title: "What's unique?", minutes: 2, tip: "Find the 1–2 things this face is known for. Start with the ones in Push these." },
    { title: "Push it", minutes: 8, tip: "Stretch those features, shrink everything else. If it doesn't look wrong, push more." },
    { title: "Gross details", minutes: 7, tip: "Wrinkles, veins, wet gums, eye bags, sweat. A shine dot makes anything look wet." },
  ],
  intro: "Draw a face, then push 1–2 features way past normal. You get a close-up photo, features to exaggerate, four steps and optional timers.",
  startLabel: "Get a face",
  loadingLabel: "Finding a face…",
  doneLabel: "Beautifully gross!",
  anotherLabel: "Do another face",
  stepsHeading: "Four steps",
  noPhotoText: "Use a mirror (pull a face) or a photo of a friend, and push the same features.",
  push: true,
  tutorialId: "tL4M5Jhkz1A",
  tutorialSummary: "Watch: how to exaggerate",
};

export default function CaricaturePage() {
  return (
    <main style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px 40px" }}>
      <h1 style={{ fontSize: 44, margin: "12px 0 18px" }}>Caricature practice</h1>
      <StepSession config={CARICATURE} />
    </main>
  );
}
