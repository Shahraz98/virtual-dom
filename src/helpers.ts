import type { Key, VComponent, VElement, VNode } from "./types";

export function isText(vnode: VNode): vnode is string {
  return typeof vnode === "string";
}

export function isComponent(vnode: VNode): vnode is VComponent {
  return typeof vnode !== "string" && "component" in vnode;
}

export function isElement(vnode: VNode): vnode is VElement {
  return typeof vnode !== "string" && !("component" in vnode);
}

export function toKey(value: unknown): Key | undefined {
  return typeof value === "string" || typeof value === "number" ? value : undefined;
}

export function getKey(vnode: VNode): Key | undefined {
  if (isText(vnode)) {
    return undefined;
  }

  if (isComponent(vnode)) {
    return vnode.key;
  }

  return toKey(vnode.attrs.key);
}
