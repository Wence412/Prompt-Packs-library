(() => {
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const deck = document.querySelector(".deck");
  if (deck) {
    const track = deck.closest(".track"),
      hero = deck.parentElement;
    const update = () => {
      const distance = track.offsetHeight - hero.offsetHeight;
      const p = distance
        ? Math.min(
            1,
            Math.max(0, -track.getBoundingClientRect().top / distance),
          )
        : 1;
      deck.style.setProperty("--spread", p);
      deck.querySelector(".orbit").style.transform = motion.matches
        ? "translateY(" + -5 * p + "%)"
        : "none";
    };
    new ResizeObserver(() => {
      hero.style.setProperty("--hero-height", hero.offsetHeight + "px");
      update();
    }).observe(hero);
    addEventListener("scroll", update, { passive: true });
    motion.addEventListener("change", update);
    update();
  }
  for (const tile of document.querySelectorAll(".domain-card")) {
    tile.addEventListener("pointermove", (e) => {
      if (!motion.matches || e.pointerType !== "mouse") return;
      const r = tile.getBoundingClientRect();
      tile.style.transform =
        "perspective(800px) rotateY(" +
        (((e.clientX - r.left) / r.width) * 12 - 6) +
        "deg) rotateX(" +
        (6 - ((e.clientY - r.top) / r.height) * 12) +
        "deg)";
    });
    tile.addEventListener("pointerleave", () => (tile.style.transform = ""));
  }
})();
const photos = document.querySelectorAll(".has-photo");
if ("IntersectionObserver" in window) {
  const loader = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add("loaded");
          loader.unobserve(entry.target);
        }
    },
    { rootMargin: "300px" },
  );
  photos.forEach((photo) => loader.observe(photo));
} else photos.forEach((photo) => photo.classList.add("loaded"));
