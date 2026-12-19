export interface VElement {
  tag: string,
  attrs: VAttrs,
  children: VNode[]
}

export type VAttrValue = string | number | boolean | ((ev: Event) => void) | null | undefined;
export type VAttrs = Record<string, VAttrValue>;
export type VNode = VElement | string;
export type VChild = VNode | VChild[] | number | boolean | null | undefined;