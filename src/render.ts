import { setProp } from "./props";
import type { VNode } from "./types";

export default function render(vnode: VNode): Node {
  if (typeof vnode === "string") {
    return document.createTextNode(vnode);
  }

  const el = document.createElement(vnode.tag);

  for (const [name, value] of Object.entries(vnode.attrs)) {
    setProp(el, name, value);
  }

  for (const child of vnode.children) {
    el.appendChild(render(child));
  }

  return el;
}