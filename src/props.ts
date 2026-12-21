import type { StyleObject, VAttrs, VAttrValue } from "./types";

const ATTRIBUTE_NAMES: Record<string, string> = {
  className: "class",
  htmlFor: "for",
};

export function setProp(el: HTMLElement, name: string, value: VAttrValue): void {
  if (name === "key") {
    return;
  }

  if (typeof value === "function" && name.startsWith("on")) {
    el.addEventListener(toEventName(name), value);
    return;
  }

  if (name === "style" && isStyleObject(value)) {
    for (const [property, propertyValue] of Object.entries(value)) {
      setStyleProperty(el, property, propertyValue);
    }
    return;
  }

  if (setFormProp(el, name, value)) {
    return;
  }

  const attrName = toAttributeName(name);

  if (value === null || value === undefined || value === false) {
    el.removeAttribute(attrName);
  } else if (value === true) {
    el.setAttribute(attrName, "");
  } else {
    el.setAttribute(attrName, String(value));
  }
}

export function updateProps(el: HTMLElement, oldAttrs: VAttrs, newAttrs: VAttrs): void {
  for (const [name, value] of Object.entries(newAttrs)) {
    const oldValue = oldAttrs[name];
    if (value !== oldValue) {
      if (name === "style") {
        updateStyle(el, oldValue, value);
        continue;
      }
      if (typeof oldValue === "function" && name.startsWith("on")) {
        removeProp(el, name, oldValue);
      }
      setProp(el, name, value);
    }
  }

  for (const name of Object.keys(oldAttrs)) {
    if (!(name in newAttrs)) {
      removeProp(el, name, oldAttrs[name]);
    }
  }
}

export function removeProp(el: HTMLElement, name: string, oldValue: VAttrValue): void {
  if (name === "key") {
    return;
  }

  if (typeof oldValue === "function" && name.startsWith("on")) {
    el.removeEventListener(toEventName(name), oldValue);
    return;
  }

  if (setFormProp(el, name, null)) {
    return;
  }

  el.removeAttribute(toAttributeName(name));
}

function updateStyle(el: HTMLElement, oldValue: VAttrValue, newValue: VAttrValue): void {
  if (!isStyleObject(newValue)) {
    setProp(el, "style", newValue);
    return;
  }

  if (!isStyleObject(oldValue)) {
    el.removeAttribute("style");
    setProp(el, "style", newValue);
    return;
  }

  for (const property of Object.keys(oldValue)) {
    if (!(property in newValue)) {
      setStyleProperty(el, property, null);
    }
  }

  for (const [property, propertyValue] of Object.entries(newValue)) {
    if (propertyValue !== oldValue[property]) {
      setStyleProperty(el, property, propertyValue);
    }
  }
}

function setStyleProperty(el: HTMLElement, property: string, value: StyleObject[string]): void {
  const cssName = toCssPropertyName(property);
  if (value === null || value === undefined || value === "") {
    el.style.removeProperty(cssName);
  } else {
    el.style.setProperty(cssName, String(value));
  }
}

function toCssPropertyName(property: string): string {
  if (property.startsWith("--")) {
    return property;
  }
  return property.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

function isStyleObject(value: VAttrValue): value is StyleObject {
  return typeof value === "object" && value !== null;
}

function toAttributeName(name: string): string {
  return ATTRIBUTE_NAMES[name] ?? name;
}

function toEventName(name: string): string {
  return name.slice(2).toLowerCase();
}

function setFormProp(el: HTMLElement, name: string, value: VAttrValue): boolean {
  if (name === "value" && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
    const newValue = String(value ?? "");
    if (el.value !== newValue) {
      el.value = newValue;
    }
    return true;
  }

  if (name === "checked" && el instanceof HTMLInputElement) {
    el.checked = Boolean(value);
    return true;
  }

  if (name === "selected" && el instanceof HTMLOptionElement) {
    el.selected = Boolean(value);
    return true;
  }

  return false;
}
