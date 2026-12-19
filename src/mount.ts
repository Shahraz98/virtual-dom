import render from "./render";
import type { VNode } from "./types";

export default function mount(vnode: VNode, container: HTMLElement): void {
  container.replaceChildren(render(vnode));
}
