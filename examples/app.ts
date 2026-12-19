import createElement from "../src/createElement";
import mount from "../src/mount";

const fruits = ["apple", "banana", "cherry"];
const count = 42;
const isLoggedIn = false;

const tree = createElement(
  "div",
  { id: "app-root", className: "container" },
  createElement("h1", {}, "Virtual DOM demo"),
  createElement(
    "ul",
    { id: "list" },
    "Items:",
    fruits.map((fruit) => createElement("li", {}, fruit)),
    false,
    count,
    null
  ),
  isLoggedIn && createElement("p", {}, "Welcome back!"),
  createElement("p", {}, "Count: ", count),
  createElement("button", { onclick: () => console.log("clicked") }, "Click me"),
  [[createElement("span", {}, "deeply"), [createElement("span", {}, "nested")]]],
  undefined,
  true
);

const container = document.getElementById("app");
if (!container) {
  throw new Error('No element with id "app" found in index.html');
}
mount(tree, container);

const list = tree.children[1];
console.assert(
  typeof list === "object" && list.children.length === 5,
  "ul should have 5 children: 'Items:', 3 li, '42'",
  list
);
console.assert(
  tree.children.length === 6,
  "div should have 6 children (false/undefined/true dropped, nested arrays flattened)",
  tree.children
);
console.log("Checks finished (any failures appear above as assertion errors).");
