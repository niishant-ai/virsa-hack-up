import { copyFileSync, mkdirSync } from "node:fs";

const destination = new URL("../public/submission/", import.meta.url);
mkdirSync(destination, { recursive: true });
for (const name of [
  "VIRSA-Demo.mp4",
  "VIRSA-Intro.mp4",
  "VIRSA_HackUP2026_Deck.pptx",
  "VIRSA_HackUP2026_Proposal.pdf",
  "VIRSA_HackUP2026_Deck.pdf",
]) {
  copyFileSync(new URL("../submission/" + name, import.meta.url), new URL(name, destination));
}
