import { isComponent, isText } from "./helpers";
import { setProp } from "./props";
import type { VNode } from "./types";

export default function render(vnode: VNode): Node {
  if (isText(vnode)) {
    return document.createTextNode(vnode);
  }

  if (isComponent(vnode)) {
    const { component, props, children } = vnode;
    const renderedVNode = component(props, children);
    vnode.rendered = renderedVNode;

    return render(renderedVNode);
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