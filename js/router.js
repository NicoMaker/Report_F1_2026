const LD =
  '<div class="ld" role="status"><svg viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="103" fill="none" stroke="var(--line)" stroke-width="12"/><g transform="translate(66 70) scale(.45)"><rect x="30" y="0" width="28" height="44" rx="8" fill="#15171c"/><circle cx="44" cy="13" r="8" fill="#3a0a08"/><circle cx="44" cy="31" r="8" fill="#3a0a08"/><g class="l l0" fill="#ff1e14"><circle cx="44" cy="13" r="8"/><circle cx="44" cy="31" r="8"/></g><rect x="68" y="0" width="28" height="44" rx="8" fill="#15171c"/><circle cx="82" cy="13" r="8" fill="#3a0a08"/><circle cx="82" cy="31" r="8" fill="#3a0a08"/><g class="l l1" fill="#ff1e14"><circle cx="82" cy="13" r="8"/><circle cx="82" cy="31" r="8"/></g><rect x="106" y="0" width="28" height="44" rx="8" fill="#15171c"/><circle cx="120" cy="13" r="8" fill="#3a0a08"/><circle cx="120" cy="31" r="8" fill="#3a0a08"/><g class="l l2" fill="#ff1e14"><circle cx="120" cy="13" r="8"/><circle cx="120" cy="31" r="8"/></g><rect x="144" y="0" width="28" height="44" rx="8" fill="#15171c"/><circle cx="158" cy="13" r="8" fill="#3a0a08"/><circle cx="158" cy="31" r="8" fill="#3a0a08"/><g class="l l3" fill="#ff1e14"><circle cx="158" cy="13" r="8"/><circle cx="158" cy="31" r="8"/></g><rect x="182" y="0" width="28" height="44" rx="8" fill="#15171c"/><circle cx="196" cy="13" r="8" fill="#3a0a08"/><circle cx="196" cy="31" r="8" fill="#3a0a08"/><g class="l l4" fill="#ff1e14"><circle cx="196" cy="13" r="8"/><circle cx="196" cy="31" r="8"/></g></g><circle class="pg" cx="120" cy="120" r="103" pathLength="100" fill="none" stroke="#e10600" stroke-width="12" transform="translate(120 120) rotate(90) scale(1 -1) translate(-120 -120)"/><g class="fin"><path d="M112 215h16v16h-16z" fill="#fff" stroke="#111"/><path d="M112 215h4v4h-4zM120 215h4v4h-4zM116 219h4v4h-4zM124 219h4v4h-4zM112 223h4v4h-4zM120 223h4v4h-4zM116 227h4v4h-4zM124 227h4v4h-4z" fill="#111"/></g><g class="orb"><g transform="translate(49.6 157) scale(.55)"><path d="M62 72H76V88H100L112 76H130L136 82L190 92V98H70L62 90Z" fill="#e10600"/><path d="M58 70H80M180 101H198" stroke="var(--fg)" stroke-width="5"/><circle cx="121" cy="74" r="6" fill="var(--fg)"/><circle cx="84" cy="96" r="13" fill="#15171c" stroke="var(--mut)" stroke-width="3"/><circle cx="166" cy="96" r="13" fill="#15171c" stroke="var(--mut)" stroke-width="3"/></g></g><text class="pc" x="120" y="112" text-anchor="middle" font-size="28" font-weight="700" fill="var(--fg)">0%</text><text x="120" y="142" text-anchor="middle" font-size="12" fill="var(--fg)">Caricamento</text><text x="120" y="156" text-anchor="middle" font-size="12" fill="var(--fg)">in corso…</text></svg></div>';
// Segmento rosso sotto la voce attiva del menu (riga a tutta larghezza dell'header)
function bar() {
  const b = $("#nb"),
    a = document.querySelector("nav a.on");
  if (!b) return;
  if (!a) {
    b.style.opacity = 0;
    return;
  }
  const h = b.parentNode.getBoundingClientRect(),
    r = a.getBoundingClientRect();
  b.style.opacity = 1;
  b.style.left = Math.max(0, r.left - h.left) + "px";
  b.style.width = Math.min(r.width, h.right - r.left) + "px";
}
addEventListener("resize", bar);
addEventListener("load", bar);
document.querySelector("nav").addEventListener("scroll", bar);
let P = 0;
function prog(p) {
  P = Math.max(P, p);
  const e = document.querySelector("div.ld");
  if (!e) return;
  e.style.setProperty("--p", P);
  e.querySelector(".pc").textContent = Math.round(P) + "%";
}
// avanza a ogni richiesta completata
function track(list) {
  let done = 0;
  P = 0;
  return Promise.all(
    list.map((x) => x.finally(() => prog((++done / list.length) * 90))),
  );
}
async function route() {
  const [, v = "", a, b] = location.hash.split("/");
  document
    .querySelectorAll("nav a")
    .forEach((x) =>
      x.classList.toggle(
        "on",
        x.getAttribute("href") ===
          "#/" + ({ driver: "drivers", team: "teams" }[v] ?? v),
      ),
    );
  bar();
  try {
    if (!S.races) {
      A.innerHTML = LD;
      // i dati si scaricano già durante l'intro; il loader riparte quando l'intro finisce
      await Promise.all([
        init().then(() => prog(100)),
        introDone.then(() => {
          A.innerHTML = LD;
          requestAnimationFrame(() => requestAnimationFrame(() => prog(P)));
          return new Promise((ok) => setTimeout(ok, 1500));
        }),
      ]);
    }
    ({
      "": cal,
      drivers,
      teams,
      team: () => team(a),
      driver: () => driver(a),
      race: () => race(a, b),
      search: () => searchPage(a),
    })[v]?.();
    scrollTo(0, 0);
  } catch (e) {
    A.innerHTML = `<p class="err">${e.message}</p>`;
  }
}
$("#rf").onclick = () => {
  F1.reset();
  for (const k in S) delete S[k];
  route();
};
addEventListener("hashchange", route);
route();
