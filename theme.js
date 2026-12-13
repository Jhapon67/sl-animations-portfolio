const themeButton = document.querySelector("[data-theme-toggle]");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  if (!themeButton) return;

  themeButton.textContent = theme === "dark" ? "Light mode" : "Dark mode";
  themeButton.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
  themeButton.setAttribute("aria-pressed", String(theme === "dark"));
}

let savedTheme = "light";
try {
  if (localStorage.getItem("sl-animations-theme") === "dark") savedTheme = "dark";
} catch (error) {
  console.error("Could not read the saved theme preference.", error);
}
applyTheme(savedTheme);

if (themeButton) {
  themeButton.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    try {
      localStorage.setItem("sl-animations-theme", nextTheme);
    } catch (error) {
      console.error("Could not save the theme preference.", error);
    }
  });
}
