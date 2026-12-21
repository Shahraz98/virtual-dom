import { beforeEach, describe, expect, it, vi } from "vitest";
import createElement from "../src/createElement";
import mount from "../src/mount";
import type { Component, VNode } from "../src/types";

let container: HTMLElement;

beforeEach(() => {
  container = document.createElement("div");
});

function list(items: string[], keyed: boolean): VNode {
  return createElement(
    "ul",
    {},
    items.map((item) => createElement("li", keyed ? { key: item } : {}, item))
  );
}

function listItems(): Element[] {
  return Array.from(container.querySelectorAll("li"));
}

describe("mount and patch", () => {
  it("renders on the first call", () => {
    mount(createElement("p", {}, "hi"), container);
    expect(container.innerHTML).toBe("<p>hi</p>");
  });

  it("updates text and attributes in place", () => {
    mount(createElement("p", { id: "a" }, "one"), container);
    const p = container.firstChild;

    mount(createElement("p", { id: "b" }, "two"), container);

    expect(container.firstChild).toBe(p);
    expect(container.innerHTML).toBe('<p id="b">two</p>');
  });

  it("replaces an element when the tag changes", () => {
    mount(createElement("p", {}, "x"), container);
    const p = container.firstChild;

    mount(createElement("section", {}, "x"), container);

    expect(container.firstChild).not.toBe(p);
    expect(container.innerHTML).toBe("<section>x</section>");
  });

  it("keeps what the user typed into an input across re-renders", () => {
    const view = (count: number) => createElement("div", {}, createElement("p", {}, count), createElement("input", {}));
    mount(view(0), container);
    container.querySelector("input")!.value = "typed";

    mount(view(1), container);

    expect(container.querySelector("p")!.textContent).toBe("1");
    expect(container.querySelector("input")!.value).toBe("typed");
  });

  it("does not pile up event handlers across re-renders", () => {
    const handler = vi.fn();
    for (let i = 0; i < 5; i++) {
      mount(createElement("button", { onclick: () => handler() }, "+1"), container);
    }

    container.querySelector("button")!.click();

    expect(handler).toHaveBeenCalledTimes(1);
  });
});

describe("children", () => {
  it("adds and removes unkeyed children", () => {
    mount(list(["a", "b", "c", "d", "e"], false), container);
    mount(list(["a", "b"], false), container);
    expect(listItems().map((li) => li.textContent)).toEqual(["a", "b"]);

    mount(list(["a", "b", "c"], false), container);
    expect(listItems().map((li) => li.textContent)).toEqual(["a", "b", "c"]);
  });

  it("reuses keyed DOM nodes when items are inserted and reordered", () => {
    mount(list(["a", "b", "c", "d"], true), container);
    const [a, b, c, d] = listItems();

    mount(list(["a", "b", "e", "c", "f", "d"], true), container);
    const after = listItems();
    expect(after.map((li) => li.textContent)).toEqual(["a", "b", "e", "c", "f", "d"]);
    expect([after[0], after[1], after[3], after[5]]).toEqual([a, b, c, d]);

    mount(list(["d", "c", "b", "a"], true), container);
    expect(listItems()).toEqual([d, c, b, a]);
  });

  it("removes the right keyed items", () => {
    mount(list(["a", "b", "c", "d"], true), container);
    const [a, , c] = listItems();

    mount(list(["a", "c"], true), container);

    expect(listItems()).toEqual([a, c]);
  });
});

describe("components", () => {
  it("patches a component's output in place when its props change", () => {
    const Counter: Component<{ count: number }> = (props) => createElement("p", {}, "Count: ", props.count);
    mount(createElement(Counter, { count: 1 }), container);
    const p = container.firstChild;

    mount(createElement(Counter, { count: 2 }), container);

    expect(container.firstChild).toBe(p);
    expect(container.textContent).toBe("Count: 2");
  });

  it("replaces the output when a different component is rendered", () => {
    const A: Component = () => createElement("p", {}, "same");
    const B: Component = () => createElement("p", {}, "same");
    mount(createElement(A, {}), container);
    const p = container.firstChild;

    mount(createElement(B, {}), container);

    expect(container.firstChild).not.toBe(p);
  });

  it("keeps keyed components with their DOM nodes", () => {
    const Item: Component<{ text: string }> = (props) => createElement("li", {}, props.text, createElement("input", {}));
    const view = (items: string[]) =>
      createElement("ul", {}, items.map((text) => createElement(Item, { key: text, text })));

    mount(view(["apple", "banana", "cherry"]), container);
    (container.querySelectorAll("input")[1] as HTMLInputElement).value = "note";

    mount(view(["kiwi", "cherry", "banana", "apple"]), container);

    const banana = listItems().find((li) => li.textContent === "banana")!;
    expect(banana.querySelector("input")!.value).toBe("note");
  });
});
