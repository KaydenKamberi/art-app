import { StepSession, type StepConfig } from "@/components/step-session";

export const metadata = { title: "Portrait practice · Sketch Practice" };

// Kayden's block-in method, step by step.
const PORTRAIT: StepConfig = {
  storageKey: "portrait-session-v1",
  category: "portrait",
  practiceType: "portrait",
  steps: [
    { title: "Outline", minutes: 5, tip: "Big shapes only: head, jaw, neck, hairline. Light lines you can erase." },
    { title: "Block in the heavy shadows", minutes: 10, tip: "Squint. Fill the darkest shapes as flat tone: eye sockets, under the nose, the shadow side." },
    { title: "Block in the complex shadows", minutes: 10, tip: "Now the smaller, lighter shadows inside the light side: cheek planes, lips, the edge of the nose." },
    { title: "Blend", minutes: 5, tip: "Soften edges where form turns slowly; keep edges sharp where it turns fast. Don't blend everything." },
  ],
  intro: "Draw one portrait in four steps. You get a reference photo, a checklist, and an optional timer for each step.",
  startLabel: "Get a portrait",
  loadingLabel: "Finding a portrait…",
  doneLabel: "Portrait done!",
  anotherLabel: "Start another portrait",
  stepsHeading: "Your four steps",
  noPhotoText: "Use a mirror, or a photo of someone you know, and follow the same four steps.",
  tutorialId: "kbAd8LPFrn0",
  tutorialSummary: "Watch: shadow blocking",
};

export default function PortraitPage() {
  return (
    <main style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px 40px" }}>
      <h1 style={{ fontSize: 44, margin: "12px 0 18px" }}>Portrait block-in</h1>
      <StepSession config={PORTRAIT} />
    </main>
  );
}
