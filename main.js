"use strict";

document.documentElement.classList.add("js");
const menu = document.querySelector(".menu");
const nav = document.querySelector("nav");
const language = document.querySelector(".language");
const destination = language.getAttribute("href");
const links = Array.from(nav.querySelectorAll("a"));
const sections = links.map(link => document.querySelector(link.hash));
const header = document.querySelector(".masthead");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
header.addEventListener("focusout", event => {
  if (!header.contains(event.relatedTarget)) setMenu(false);
});

const extra = document.querySelector(".more");
function followHash() {
  if (location.hash === "#more") extra.open = true;
}
followHash();
window.addEventListener("hashchange", followHash);
let scheduled = false;
function markSection() {
  scheduled = false;
  if (nav.classList.contains("open")) return;
  const line = header.getBoundingClientRect().bottom + 65;
  let index = -1;
  if (window.scrollY > 8) {
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= line) index = i;
    });
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3) index = sections.length - 1;
  }
  links.forEach((link, i) => {
    if (index === i) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  let hash = links[index]?.hash || "";
  const target = document.getElementById(location.hash.slice(1));
  if (target && target.classList.contains("paper") && target.getBoundingClientRect().top < line && target.getBoundingClientRect().bottom > line) hash = location.hash;
  if (extra.open && extra.getBoundingClientRect().top <= line && extra.getBoundingClientRect().bottom > line) hash = "#more";
  language.href = destination + hash;
}
function schedule() {
  if (!scheduled) requestAnimationFrame(markSection);
  scheduled = true;
}
window.addEventListener("scroll", schedule, { passive: true });
window.addEventListener("resize", schedule);
window.addEventListener("load", schedule);
extra.addEventListener("toggle", schedule);
markSection();

const viewer = document.querySelector("dialog");
const large = viewer.querySelector("img");
if (typeof viewer.showModal === "function") {
  document.querySelectorAll(".figure").forEach(figure => {
    figure.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      large.src = figure.href;
      large.alt = figure.querySelector("img").alt;
      viewer.querySelector("h2").textContent = figure.closest("article").querySelector("h3").textContent;
      viewer.showModal();
    });
  });
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });
  large.addEventListener("click", () => large.classList.toggle("zoom"));
  viewer.addEventListener("close", () => large.classList.remove("zoom"));
}
