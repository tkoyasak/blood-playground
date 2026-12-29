// The figures are complete without this script. It only changes which part of one is picked.
const $ = (id) => document.getElementById(id);

// Buttons in `buttons` each show the panel of `panels` with the same data-i.
function panels(buttons, panels) {
  buttons.addEventListener("click", (e) => {
    const i = e.target.closest("button")?.dataset.i;
    if (i === undefined) return;
    for (const b of buttons.children) b.setAttribute("aria-pressed", b.dataset.i === i);
    for (const p of panels.children) p.hidden = p.dataset.i !== i;
  });
}
panels($("chars"), $("work"));
panels($("pick"), $("rows"));

// The buttons of the first lane outline their column in every lane.
$("steps").addEventListener("click", (e) => {
  const i = e.target.closest("button")?.dataset.i;
  if (i === undefined) return;
  for (const s of $("steps").querySelectorAll(".lane [data-i]")) {
    s.classList.toggle("c", s.dataset.i === i);
    if (s.tagName === "BUTTON") s.setAttribute("aria-pressed", s.dataset.i === i);
  }
});
