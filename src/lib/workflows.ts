import { sources, type Topic } from "./demo-data.ts";

export function evidenceFor(topic: Topic, selected: readonly string[]) {
  return sources.filter(source => source.topic === topic && selected.includes(source.id));
}
