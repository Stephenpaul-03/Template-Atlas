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
