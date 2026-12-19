import normalizeChildren from "./normalizeChildren";
import type { VAttrs, VChild, VElement } from "./types";

export default function createElement(
  tagName: string,
  attrs?: VAttrs,
  ...children: VChild[]
): VElement {
  return {
    tag: tagName,
    attrs: attrs ?? {},
    children: normalizeChildren(children),
  };
}