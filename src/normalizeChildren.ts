import type { VChild, VNode } from "./types";

export default function normalizeChildren(children: VChild[]): VNode[] {
  return children.flatMap((child) => {
    if (Array.isArray(child)) {
      return normalizeChildren(child);
    } else if (typeof child === "number") {
      return [child.toString()];
    } else if (typeof child === "boolean" || child === null || child === undefined) {
      return [];
    } else {
      return [child];
    }
  });
}