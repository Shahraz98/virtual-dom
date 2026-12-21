import createElement from "../src/createElement";
import mount from "../src/mount";
import type { VNode } from "../src/types";

interface Item {
  id: number;
  text: string;
}

const state = {
  count: 0,
  renders: 0,
  nextId: 4,
  items: [
    { id: 1, text: "apple" },
    { id: 2, text: "banana" },
    { id: 3, text: "cherry" },
  ] as Item[],
};

const fruits = ["kiwi", "mango", "pear", "plum", "grape", "lemon", "melon", "peach"];

function newItem(): Item {
  const id = state.nextId++;
  return { id, text: fruits[id % fruits.length] ?? "fruit" };
}

function setState(change: () => void): void {
  change();
  update();
}

function view(): VNode {
  return createElement(
    "div",
    { id: "app-root", className: "container" },
    createElement("h1", {}, "Virtual DOM demo"),
    createElement("p", { className: "renders" }, "Renders: ", state.renders),

    createElement(
      "section",
      {},
      createElement("h2", {}, "Counter"),
      createElement("p", { className: "count" }, "Count: ", state.count),
      createElement("button", { onclick: () => setState(() => state.count++) }, "+1"),
      createElement("button", { onclick: () => setState(() => state.count--) }, "-1"),
      createElement(
        "button",
        { onclick: () => setState(() => (state.count = 0)), disabled: state.count === 0 },
        "Reset"
      ),
      createElement("p", {}, "Type here, then click +1. The text stays because the input is patched, not recreated:"),
      createElement("input", { className: "free-text", placeholder: "type something" }),
      state.count >= 5 && createElement("p", { className: "high" }, "Count is 5 or more!")
    ),

    createElement(
      "section",
      {},
      createElement("h2", {}, "Keyed list (", state.items.length, " items)"),
      createElement("button", { onclick: () => setState(() => state.items.unshift(newItem())) }, "Add to top"),
      createElement("button", { onclick: () => setState(() => state.items.push(newItem())) }, "Add to bottom"),
      createElement(
        "button",
        { onclick: () => setState(() => state.items.shift()), disabled: state.items.length === 0 },
        "Remove first"
      ),
      createElement("button", { onclick: () => setState(() => state.items.reverse()) }, "Reverse"),
      createElement("p", {}, "Type a note next to an item, then add to top or reverse. The note moves with its item:"),
      createElement(
        "ul",
        {},
        state.items.map((item) =>
          createElement(
            "li",
            { key: item.id },
            `#${item.id} ${item.text} `,
            createElement("input", { placeholder: "note" }),
            createElement(
              "button",
              { onclick: () => setState(() => (state.items = state.items.filter((i) => i.id !== item.id))) },
              "×"
            )
          )
        )
      )
    )
  );
}

const appElement = document.getElementById("app");
if (!appElement) {
  throw new Error('No element with id "app" found in index.html');
}
const container: HTMLElement = appElement;

function update(): void {
  state.renders++;
  mount(view(), container);
}

update();
