const nav = document.querySelector(".docs-nav-mobile");

if (nav) {
  const mobile = window.matchMedia("(max-width: 42rem)");
  const sync = () => { nav.open = !mobile.matches; };
  sync();
  mobile.addEventListener("change", sync);
}
