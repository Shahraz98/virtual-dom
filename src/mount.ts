import patch from "./patch";
import render from "./render";
import type { VNode } from "./types";

const previousVNodes = new WeakMap<HTMLElement, VNode>();

export default function mount(vnode: VNode, container: HTMLElement): void {
  const oldVNode = previousVNodes.get(container);

  if (oldVNode === undefined) {
    container.replaceChildren(render(vnode));
  } else {
    patch(container, oldVNode, vnode, 0);
  }

  previousVNodes.set(container, vnode);
}
