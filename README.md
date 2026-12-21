# virtual-dom

A light-weight virtual DOM built in TypeScript, mostly inspired by React.

## Running it

```bash
npm install
npm run dev     # starts the demo (examples/app.ts)
npm run check   # type-checks the project
npm test        # runs the tests (Vitest + happy-dom)
```

## Example

```ts
import createElement from "./src/createElement";
import mount from "./src/mount";
import type { Component } from "./src/types";

const Counter: Component<{ count: number }> = (props) =>
  createElement("p", {}, "Count: ", props.count);

let count = 0;
const container = document.getElementById("app")!;

function update() {
  mount(createElement(Counter, { count }), container);
}

setInterval(() => { count++; update(); }, 1000);
update();
```

The first `mount` builds the DOM. Every later call compares the new tree with the previous one and only changes what is different.

## What it does

- `createElement(tag, attrs, ...children)` builds virtual nodes. Children can be strings, numbers, arrays (e.g. from `.map()`), or `null`/`false` for conditional rendering.
- Attributes, `className`, `htmlFor`, boolean attributes and event handlers (`onclick` or `onClick`). `value`, `checked` and `selected` are set as properties, so form inputs update correctly.
- `style` as a string or an object (`{ backgroundColor: "red", "--gap": "4px" }`). On update, only the changed style properties are touched.
- Diffing and patching: text, attributes and children are updated in place instead of being recreated. Typed text in an input survives a re-render.
- Keyed children: give list items a `key` and they keep their DOM node (and its state) when the list is reordered, or when items are added or removed.
- Function components with typed props and children: `createElement(Counter, { count: 3 })`.

## Project structure

| File | Purpose |
|---|---|
| `src/types.ts` | Virtual node types |
| `src/createElement.ts` | Creates element and component nodes |
| `src/normalizeChildren.ts` | Cleans up children (flattens arrays, drops `null`/`false`, converts numbers) |
| `src/render.ts` | Turns a virtual node into a real DOM node |
| `src/props.ts` | Sets, updates and removes attributes and event handlers |
| `src/patch.ts` | Compares old and new trees and updates the DOM |
| `src/mount.ts` | Entry point: renders the first time, patches after that |
| `src/helpers.ts` | Type guards and key helpers |
| `examples/app.ts` | Demo app |
| `tests/` | Tests for each module |

## What it doesn't do

- No state management. Your app keeps its own state and calls `mount` again when it changes.
- No hooks or component lifecycle.
- Every component runs again on each update; there is no `memo`.
- Components must return a single node. Fragments and `null` aren't supported; return `""` to render nothing.
- No SVG support.
- No JSX setup.
