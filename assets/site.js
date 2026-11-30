// Chapter menu on small screens, and search across the lessons. No tracking, and nothing is sent anywhere.
(() => {
  const nav = document.getElementById("menu");
  const button = document.getElementById("menu-button");
  button.addEventListener("click", () => button.setAttribute("aria-expanded", String(nav.classList.toggle("open"))));

  const box = document.getElementById("search");
  const results = document.getElementById("results");
  const chapters = document.getElementById("chapters");
  box.addEventListener("input", () => {
    const words = box.value.toLowerCase().split(/\s+/).filter(Boolean);
    results.hidden = words.length === 0;
    chapters.hidden = words.length > 0;
    results.textContent = "";
    if (!words.length) return;
    const found = (window.SEARCH_INDEX || []).filter((e) => words.every((w) => `${e.title} ${e.text}`.toLowerCase().includes(w))).slice(0, 12);
    for (const e of found) {
      const at = Math.max(0, e.text.toLowerCase().indexOf(words[0]) - 30);
      const link = document.createElement("a");
      link.href = e.url;
      link.textContent = e.title;
      const bit = document.createElement("small");
      bit.textContent = `…${e.text.slice(at, at + 90)}…`;
      link.appendChild(bit);
      const li = document.createElement("li");
      li.appendChild(link);
      results.appendChild(li);
    }
    if (!found.length) results.textContent = "Nothing found. Try a shorter word.";
  });
})();

// Screenshots are small in the page: a click opens the full-size picture in a new tab.
for (const img of document.querySelectorAll("figure img")) {
  const link = document.createElement("a");
  link.href = img.getAttribute("src");
  link.target = "_blank";
  link.rel = "noopener";
  link.title = "Open the full-size picture";
  img.replaceWith(link);
  link.appendChild(img);
}
