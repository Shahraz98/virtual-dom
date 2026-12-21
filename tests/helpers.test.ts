import { describe, expect, it } from "vitest";
import createElement from "../src/createElement";
import { getKey, isComponent, isElement, isText, toKey } from "../src/helpers";
import type { Component } from "../src/types";

const Hello: Component = () => "hello";

describe("type guards", () => {
  it("tell text, elements and components apart", () => {
    const text = "hi";
    const element = createElement("p", {});
    const component = createElement(Hello, {});

    expect([isText(text), isText(element), isText(component)]).toEqual([true, false, false]);
    expect([isElement(text), isElement(element), isElement(component)]).toEqual([false, true, false]);
    expect([isComponent(text), isComponent(element), isComponent(component)]).toEqual([false, false, true]);
  });
});

describe("keys", () => {
  it("toKey only accepts strings and numbers", () => {
    expect(toKey("a")).toBe("a");
    expect(toKey(1)).toBe(1);
    expect(toKey(true)).toBeUndefined();
    expect(toKey(null)).toBeUndefined();
  });

  it("getKey reads keys from elements and components", () => {
    expect(getKey("text")).toBeUndefined();
    expect(getKey(createElement("li", { key: "a" }))).toBe("a");
    expect(getKey(createElement("li", {}))).toBeUndefined();
    expect(getKey(createElement(Hello, { key: 3 }))).toBe(3);
  });
});
