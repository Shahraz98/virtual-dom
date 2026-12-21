export interface VElement {
  tag: string,
  attrs: VAttrs,
  children: VNode[]
}

export interface VComponent {
  component: Component<any>,
  props: object,
  children: VNode[],
  key: Key | undefined,
  rendered: VNode | null
}

export type StyleObject = Record<string, string | number | null | undefined>;
export type VAttrValue = string | number | boolean | EventHandler | StyleObject | null | undefined;
export type VAttrs = Record<string, VAttrValue>;
export type VNode = VElement | VComponent | string;
export type VChild = VNode | VChild[] | number | boolean | null | undefined;
export type EventHandler = (ev: Event) => void;
export type Key = string | number;
export type Component<Props extends object = Record<string, unknown>> = (props: Props, children: VNode[]) => VNode;
