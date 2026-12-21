import { describe, expect, it } from "vitest";
import createElement from "../src/createElement";
import normalizeChildren from "../src/normalizeChildren";
import type { Component } from "../src/types";

describe("normalizeChildren", () => {
  it("flattens nested arrays", () => {
    expect(normalizeChildren(["a", ["b", ["c"]]])).toEqual(["a", "b", "c"]);
  });

  it("drops null, undefined and booleans", () => {
    expect(normalizeChildren(["a", null, undefined, true, false, "b"])).toEqual(["a", "b"]);
  });

  it("converts numbers to strings and keeps empty strings", () => {
    expect(normalizeChildren([42, 0, ""])).toEqual(["42", "0", ""]);
  });
});

describe("createElement", () => {
  it("creates an element vnode with normalized children", () => {
    const vnode = createElement("ul", { id: "list" }, ["a", "b"].map((x) => createElement("li", {}, x)), false, 1);

    expect(vnode.tag).toBe("ul");
    expect(vnode.attrs).toEqual({ id: "list" });
    expect(vnode.children).toHaveLength(3);
    expect(vnode.children[2]).toBe("1");
  });

  it("defaults attrs to an empty object", () => {
    expect(createElement("div").attrs).toEqual({});
  });

  it("creates a component vnode and moves key out of props", () => {
    const Hello: Component<{ name: string }> = (props) => props.name;
    const vnode = createElement(Hello, { name: "Ana", key: 7 }, "child");

    expect(vnode.component).toBe(Hello);
    expect(vnode.props).toEqual({ name: "Ana" });
    expect(vnode.key).toBe(7);
    expect(vnode.children).toEqual(["child"]);
    expect(vnode.rendered).toBeNull();
  });
});
