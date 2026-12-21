import { analyze } from "../src/core";
import { demoInputs } from "../src/demo";
import Demo from "./demo";
import "./demo.css";

export const metadata = { title: "Build with Codex · DeadlineGuard demo" };

function findings(includeSynthetic: boolean) {
  const { target, sources, claims } = demoInputs(includeSynthetic);
  return { ...analyze(target, sources, claims), sourceCount: sources.length };
}

export default function Home() {
  return <Demo both={findings(true)} single={findings(false)} />;
}
