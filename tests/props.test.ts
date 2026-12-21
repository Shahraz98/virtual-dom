import { describe, expect, it, vi } from "vitest";
import { removeProp, setProp, updateProps } from "../src/props";

describe("setProp / removeProp", () => {
  it("sets plain, renamed and boolean attributes", () => {
    const el = document.createElement("label");
    setProp(el, "id", 7);
    setProp(el, "className", "primary");
    setProp(el, "htmlFor", "name");
    setProp(el, "hidden", true);
    setProp(el, "key", "ignored");

    expect(el.getAttribute("id")).toBe("7");
    expect(el.getAttribute("class")).toBe("primary");
    expect(el.getAttribute("for")).toBe("name");
    expect(el.hasAttribute("hidden")).toBe(true);
    expect(el.hasAttribute("key")).toBe(false);

    setProp(el, "hidden", false);
    removeProp(el, "className", "primary");
    expect(el.hasAttribute("hidden")).toBe(false);
    expect(el.hasAttribute("class")).toBe(false);
  });

  it("adds and removes event listeners", () => {
    const el = document.createElement("button");
    const onClick = vi.fn();

    setProp(el, "onClick", onClick);
    el.click();
    removeProp(el, "onClick", onClick);
    el.click();

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(el.hasAttribute("onclick")).toBe(false);
  });

  it("sets value and checked as properties", () => {
    const input = document.createElement("input");
    input.value = "typed by user";
    setProp(input, "value", "");
    expect(input.value).toBe("");

    setProp(input, "value", undefined);
    expect(input.value).toBe("");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    setProp(checkbox, "checked", true);
    expect(checkbox.checked).toBe(true);
    removeProp(checkbox, "checked", true);
    expect(checkbox.checked).toBe(false);
  });
});

describe("updateProps", () => {
  it("replaces event handlers instead of adding more", () => {
    const el = document.createElement("button");
    const first = vi.fn();
    const second = vi.fn();

    setProp(el, "onclick", first);
    updateProps(el, { onclick: first }, { onclick: second });
    el.click();

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("removes attributes that are no longer present", () => {
    const el = document.createElement("div");
    setProp(el, "id", "a");
    setProp(el, "title", "t");
    updateProps(el, { id: "a", title: "t" }, { id: "b" });

    expect(el.getAttribute("id")).toBe("b");
    expect(el.hasAttribute("title")).toBe(false);
  });
});

describe("style", () => {
  it("applies style objects with camelCase keys and CSS variables", () => {
    const el = document.createElement("p");
    setProp(el, "style", { backgroundColor: "red", "--gap": "4px" });

    expect(el.style.getPropertyValue("background-color")).toBe("red");
    expect(el.style.getPropertyValue("--gap")).toBe("4px");
  });

  it("only changes the properties that differ", () => {
    const el = document.createElement("p");
    const oldStyle = { color: "red", fontSize: "12px" };
    setProp(el, "style", oldStyle);
    updateProps(el, { style: oldStyle }, { style: { color: "blue", marginTop: "3px" } });

    expect(el.style.getPropertyValue("color")).toBe("blue");
    expect(el.style.getPropertyValue("margin-top")).toBe("3px");
    expect(el.style.getPropertyValue("font-size")).toBe("");
  });

  it("switches between string and object styles", () => {
    const el = document.createElement("p");
    setProp(el, "style", { color: "red" });
    updateProps(el, { style: { color: "red" } }, { style: "margin: 0px" });
    expect(el.style.getPropertyValue("color")).toBe("");
    expect(el.style.getPropertyValue("margin-top")).toBe("0px");

    updateProps(el, { style: "margin: 0px" }, { style: { color: "green" } });
    expect(el.style.getPropertyValue("color")).toBe("green");
    expect(el.style.getPropertyValue("margin-top")).toBe("");
  });
});
