import createElement from "../src/createElement";
import mount from "../src/mount";
import type { Component } from "../src/types";

interface Item {
  id: number;
  text: string;
}

type ItemStyle = "detailed" | "compact";

const state = {
  count: 0,
  renders: 0,
  nextId: 4,
  itemStyle: "detailed" as ItemStyle,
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

const Section: Component<{ title: string }> = (props, children) =>
  createElement("section", { className: "section" }, createElement("h2", {}, props.title), ...children);

const HighCountMessage: Component<{ count: number }> = (props) =>
  props.count >= 5 ? createElement("p", { className: "high" }, "Count is 5 or more!") : "";

interface CounterProps {
  count: number;
  onChange: (delta: number) => void;
  onReset: () => void;
}

const Counter: Component<CounterProps> = (props) =>
  createElement(
    "div",
    { className: "counter" },
    createElement("p", { className: "count" }, "Count: ", props.count),
    createElement("button", { onclick: () => props.onChange(1) }, "+1"),
    createElement("button", { onclick: () => props.onChange(-1) }, "-1"),
    createElement("button", { onclick: props.onReset, disabled: props.count === 0 }, "Reset"),
    createElement(HighCountMessage, { count: props.count })
  );

interface ItemProps {
  item: Item;
  onRemove: (id: number) => void;
}

const DetailedItem: Component<ItemProps> = (props) =>
  createElement(
    "li",
    { className: "detailed" },
    `#${props.item.id} ${props.item.text} `,
    createElement("input", { placeholder: "note" }),
    createElement("button", { onclick: () => props.onRemove(props.item.id) }, "×")
  );

const CompactItem: Component<ItemProps> = (props) =>
  createElement("li", { className: "compact" }, props.item.text);

interface TodoListProps {
  items: Item[];
  itemStyle: ItemStyle;
  onRemove: (id: number) => void;
}

const TodoList: Component<TodoListProps> = (props) => {
  const ItemComponent = props.itemStyle === "detailed" ? DetailedItem : CompactItem;
  return createElement(
    "ul",
    {},
    props.items.map((item) => createElement(ItemComponent, { key: item.id, item, onRemove: props.onRemove }))
  );
};

const App: Component = () =>
  createElement(
    "div",
    { id: "app-root", className: "container" },
    createElement("h1", {}, "Virtual DOM demo"),
    createElement("p", { className: "renders" }, "Renders: ", state.renders),

    createElement(
      Section,
      { title: "Counter" },
      createElement(Counter, {
        count: state.count,
        onChange: (delta) => setState(() => (state.count += delta)),
        onReset: () => setState(() => (state.count = 0)),
      }),
      createElement("p", {}, "Type here, then click +1. The text stays because the input is patched, not recreated:"),
      createElement("input", { className: "free-text", placeholder: "type something" })
    ),

    createElement(
      Section,
      { title: `Keyed list (${state.items.length} items)` },
      createElement("button", { onclick: () => setState(() => state.items.unshift(newItem())) }, "Add to top"),
      createElement("button", { onclick: () => setState(() => state.items.push(newItem())) }, "Add to bottom"),
      createElement(
        "button",
        { onclick: () => setState(() => state.items.shift()), disabled: state.items.length === 0 },
        "Remove first"
      ),
      createElement("button", { onclick: () => setState(() => state.items.reverse()) }, "Reverse"),
      createElement(
        "button",
        {
          className: "toggle-style",
          onclick: () => setState(() => (state.itemStyle = state.itemStyle === "detailed" ? "compact" : "detailed")),
        },
        state.itemStyle === "detailed" ? "Switch to compact" : "Switch to detailed"
      ),
      createElement(
        "p",
        {},
        "Type a note next to an item, then add to top or reverse: the note moves with its item. ",
        "Switching style swaps the item component, so the items are recreated and notes reset."
      ),
      createElement(TodoList, {
        items: state.items,
        itemStyle: state.itemStyle,
        onRemove: (id) => setState(() => (state.items = state.items.filter((i) => i.id !== id))),
      })
    )
  );

const appElement = document.getElementById("app");
if (!appElement) {
  throw new Error('No element with id "app" found in index.html');
}
const container: HTMLElement = appElement;

function update(): void {
  state.renders++;
  mount(createElement(App, {}), container);
}

update();
