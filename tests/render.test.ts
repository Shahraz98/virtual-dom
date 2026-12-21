import { describe, expect, it } from "vitest";
import createElement from "../src/createElement";
import render from "../src/render";
import type { Component } from "../src/types";

describe("render", () => {
  it("renders text nodes", () => {
    const node = render("hello");
    expect(node.nodeType).toBe(Node.TEXT_NODE);
    expect(node.textContent).toBe("hello");
  });

  it("renders elements with attributes and children", () => {
    const vnode = createElement("ul", { id: "list" }, createElement("li", { className: "item" }, "a"), "b");
    const el = render(vnode) as HTMLElement;

    expect(el.outerHTML).toBe('<ul id="list"><li class="item">a</li>b</ul>');
  });

  it("renders components and stores their output", () => {
    const Greeting: Component<{ name: string }> = (props, children) =>
      createElement("p", {}, "Hello, ", props.name, ...children);
    const vnode = createElement(Greeting, { name: "Ana" }, "!");
    const el = render(vnode) as HTMLElement;

    expect(el.outerHTML).toBe("<p>Hello, Ana!</p>");
    expect(vnode.rendered).not.toBeNull();
  });

  it("renders nested components", () => {
    const Inner: Component = () => createElement("span", {}, "inner");
    const Outer: Component = () => createElement("div", {}, createElement(Inner, {}));

    expect((render(createElement(Outer, {})) as HTMLElement).outerHTML).toBe("<div><span>inner</span></div>");
  });
});
