/* Test harness only — never shipped to the site.
 *
 * The published runtime draws NO interface: it only registers commands and
 * listens for a grant. For tests that need a real user gesture, this snippet
 * arms a one-shot transparent overlay: the next trusted click anywhere on the
 * page enables agent mode and the overlay removes itself, so the page looks
 * exactly the same before and after. Nothing is positioned over the UI.
 *
 *   await vulcao.ready;
 *   armEnable(['slides:deck:write']);
 *   // then a real click, e.g. tools cloud_browser click-at --x 720 --y 400
 */
function armEnable(scopes) {
  var el = document.createElement('div');
  el.id = 'va-arm';
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = 'position:fixed;inset:0;background:transparent;z-index:2147483647;cursor:default';
  el.addEventListener('click', function () {
    el.remove();
    try { window.__grant = vulcao.enable({ scopes: scopes, source: 'user-toggle' }); }
    catch (e) { window.__grant = { err: String(e.message) }; }
  }, { once: true, capture: true });
  document.documentElement.appendChild(el);
  return 'armed';
}
window.armEnable = armEnable;
