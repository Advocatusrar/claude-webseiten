// Runs in <head> before the page is drawn (Base.astro, as a file of its own: the Content-Security-Policy allows no
// inline scripts). It marks the page as one with scripts, so the styles fold the main navigation behind the menu button
// on small screens from the first frame, not only once src/lib/menue.ts has run (global.css, header). Without
// JavaScript the mark is missing: no menu button, the navigation stays open. Nothing is stored.
document.documentElement.classList.add('mit-skript');
