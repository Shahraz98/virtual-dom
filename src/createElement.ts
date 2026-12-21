import normalizeChildren from "./normalizeChildren";
import type { Component, Key, VAttrs, VChild, VComponent, VElement } from "./types";

export default function createElement(
  tagName: string,
  attrs?: VAttrs,
  ...children: VChild[]
): VElement;

export default function createElement<Props extends object>(
  component: Component<Props>,
  props: Props & { key?: Key },
  ...children: VChild[]
): VComponent;

export default function createElement(
  tagOrComponent: string | Component<any>,
  attrsOrProps?: VAttrs | object,
  ...children: VChild[]
): VElement | VComponent {
  if (typeof tagOrComponent === "string") {
    return {
      tag: tagOrComponent,
      attrs: attrsOrProps as VAttrs ?? {},
      children: normalizeChildren(children),
    };
  } else {
    const { key, ...rest } = attrsOrProps as Record<string, unknown> ?? {};
    return {
      component: tagOrComponent,
      props: rest,
      children: normalizeChildren(children),
      key: typeof key === "string" || typeof key === "number" ? key : undefined,
      rendered: null,
    };
  }
}