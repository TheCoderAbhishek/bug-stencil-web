// Runs before the first paint, so a dark page never flashes white. src/shared/theme/theme.ts uses the same key.
(function () {
  var choice = null;
  try {
    choice = localStorage.getItem('bugstencil.theme');
  } catch {
    // Storage can be blocked. The system theme is used then.
  }
  var dark = choice === 'dark' || (choice !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
})();
