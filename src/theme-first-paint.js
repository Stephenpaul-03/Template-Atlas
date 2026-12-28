(() => {
  let theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
  try {
    const saved = localStorage.getItem("portfolio-gallery-theme")
    if (saved === "light" || saved === "dark") theme = saved
  } catch {
    // The device preference still applies when storage is unavailable.
  }
  document.documentElement.classList.add(theme)
})()
  
// Keep the browser-tab mark tied to the device even when the page theme is overridden.
document.addEventListener("DOMContentLoaded", () => {
  const query = window.matchMedia("(prefers-color-scheme: dark)")
  const lightIcon = document.querySelector('link[rel="icon"][media="(prefers-color-scheme: light)"]')
  const darkIcon = document.querySelector('link[rel="icon"][media="(prefers-color-scheme: dark)"]')
  if (!lightIcon || !darkIcon) return
  const lightURL = lightIcon.href
  const darkURL = darkIcon.href
  darkIcon.remove()
  lightIcon.removeAttribute("media")
  function updateIcon() {
    lightIcon.href = query.matches ? darkURL : lightURL
  }
  updateIcon()
  query.addEventListener("change", updateIcon)
}, { once: true })
