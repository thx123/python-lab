// The color theme. index.html applies a remembered theme early, to avoid a flash.
import { $ } from "./dom.js";
import { themeIcons } from "./icons.js";
import { recall, remember } from "./storage.js";

const chooser = $("#appearance");

function applyTheme(name) {
  const theme = name === "dark" || name === "light" ? name : "system";
  chooser.value = theme;
  $("#themeIcon").innerHTML = themeIcons[theme];
  if (theme === "system") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.dataset.theme = theme;
}

export function startTheme(onChange) {
  applyTheme(recall("theme") || "system");
  chooser.addEventListener("change", () => {
    applyTheme(chooser.value);
    remember("theme", chooser.value);
    onChange?.(chooser.value);
  });
}
