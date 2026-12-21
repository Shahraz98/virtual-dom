import { updateProps } from "./props";
import render from "./render";
import type { VNode } from "./types";

export default function patch(parent: HTMLElement, oldVNode: VNode, newVNode: VNode, index: number): void {
  const el = parent.childNodes[index];

  if (el === undefined) {
    throw new Error(`patch: expected a DOM node at index ${index} of <${parent.tagName.toLowerCase()}>, found none`);
  }

  patchNode(parent, el, oldVNode, newVNode);
}

function patchNode(parent: HTMLElement, el: ChildNode, oldVNode: VNode, newVNode: VNode): Node {
  if (typeof oldVNode === "string" && typeof newVNode === "string") {
    if (oldVNode !== newVNode) {
      el.textContent = newVNode;
    }
    return el;
  }

  if (
    typeof oldVNode !== "string" &&
    typeof newVNode !== "string" &&
    "component" in oldVNode &&
    "component" in newVNode &&
    oldVNode.component === newVNode.component
  ) {
    if (oldVNode.rendered === null) {
      throw new Error("patch: old component vnode has no rendered output; it was never rendered");
    }

    const newRendered = newVNode.component(newVNode.props, newVNode.children);
    newVNode.rendered = newRendered;

    return patchNode(parent, el, oldVNode.rendered, newRendered);
  }

  if (
    typeof oldVNode === "string" ||
    typeof newVNode === "string" ||
    "component" in oldVNode ||
    "component" in newVNode ||
    oldVNode.tag !== newVNode.tag
  ) {
    const newEl = render(newVNode);
    parent.replaceChild(newEl, el);
    return newEl;
  }

  if (!(el instanceof HTMLElement)) {
    throw new Error(`patch: expected an HTMLElement for <${newVNode.tag}>, but found a ${el.nodeName} node`);
  }

  updateProps(el, oldVNode.attrs, newVNode.attrs);
  patchChildren(el, oldVNode.children, newVNode.children);
  return el;
}

function patchChildren(parent: HTMLElement, oldChildren: VNode[], newChildren: VNode[]): void {
  const oldNodes = Array.from(parent.childNodes);
  const oldKeyToIndex = new Map<string, number>();
  oldChildren.forEach((child, i) => oldKeyToIndex.set(childKey(child, i), i));

  const usedOldIndices = new Set<number>();
  const matchedOldIndex = newChildren.map((child, j) => {
    const oldIndex = oldKeyToIndex.get(childKey(child, j));
    if (oldIndex !== undefined && !usedOldIndices.has(oldIndex)) {
      usedOldIndices.add(oldIndex);
      return oldIndex;
    }
    return undefined;
  });

  oldChildren.forEach((_, i) => {
    const node = oldNodes[i];
    if (!usedOldIndices.has(i) && node) {
      parent.removeChild(node);
    }
  });

  newChildren.forEach((newChild, j) => {
    const oldIndex = matchedOldIndex[j];
    const oldNode = oldIndex !== undefined ? oldNodes[oldIndex] : undefined;
    const oldChild = oldIndex !== undefined ? oldChildren[oldIndex] : undefined;

    const node = oldNode && oldChild !== undefined
      ? patchNode(parent, oldNode, oldChild, newChild)
      : render(newChild);

    const ref = parent.childNodes[j] ?? null;
    if (ref !== node) {
      parent.insertBefore(node, ref);
    }
  });
}

function childKey(vnode: VNode, index: number): string {
  let key: unknown;
  if (typeof vnode === "string") {
    key = undefined;
  } else if ("component" in vnode) {
    key = vnode.key;
  } else {
    key = vnode.attrs.key;
  }

  return key !== undefined && key !== null ? `k:${String(key)}` : `i:${index}`;
}
