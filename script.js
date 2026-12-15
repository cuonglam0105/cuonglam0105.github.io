const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".topbar nav");
menuButton?.addEventListener("click", () => nav.classList.toggle("open"));
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => nav.classList.remove("open")));

const glow = document.querySelector(".cursor-glow");
window.addEventListener("pointermove", event => {
  if (glow && window.innerWidth > 800) {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  }
});

const revealItems = document.querySelectorAll(".work-card, .intro-grid, .style-list div, .gear-content");
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealItems.forEach(item => {
  item.classList.add("reveal");
  observer.observe(item);
});
