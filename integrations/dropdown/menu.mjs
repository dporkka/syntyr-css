/* Optional, dependency-free ARIA menu behavior. Importing is inert.
 * Ordinary Syntyr action panels use Tab navigation and need no script. */
const ITEM = '[data-syn-menu-item]';
const mounted = new WeakMap();
const openingSources = new WeakMap();
const invokerOwners = new WeakMap();

export function enhanceMenu(menu) {
  if (!menu || !menu.matches?.('[popover][data-syn-menu]')) {
    throw new TypeError('enhanceMenu expects a popover with data-syn-menu');
  }
  // Manual popovers do not dismiss on Escape. The adapter promises Escape
  // dismissal and must reject this mode before applying any ARIA roles.
  if (menu.getAttribute('popover') === 'manual') {
    throw new TypeError('enhanceMenu requires an auto popover');
  }
  if (typeof menu.showPopover !== 'function') return () => {};

  if (mounted.has(menu)) return mounted.get(menu);

  const document = menu.ownerDocument;
  const root = menu.getRootNode();
  const active = () => root.activeElement ?? document.activeElement;
  const oldRole = menu.getAttribute('role');
  const oldItems = new Map();
  // Track every native opening invoker in this document or shadow root.
  const invokers = new Map();
  const triggerNames = ['aria-haspopup', 'aria-controls', 'aria-expanded'];
  let opener = null;
  function restoreInvoker(el, attributes) {
    // A retargeted invoker may already have been claimed by another mounted
    // menu. Only its current owner may restore the original authored state.
    if (invokerOwners.get(el)?.menu !== menu) return;
    invokerOwners.delete(el);
    for (const [name, value] of attributes) {
      if (value === null) el.removeAttribute(name);
      else el.setAttribute(name, value);
    }
  }
  function syncInvokers() {
    const current = new Set(menu.id ? [...root.querySelectorAll('[popovertarget]')].filter(el =>
      el.getAttribute('popovertarget') === menu.id &&
      el.getAttribute('popovertargetaction') !== 'hide') : []);
    for (const [el, attrs] of invokers) {
      if (!current.has(el)) {
        restoreInvoker(el, attrs);
        invokers.delete(el);
        if (opener === el) opener = null;
      }
    }
    for (const el of current) {
      if (!invokers.has(el)) {
        const original = invokerOwners.get(el)?.attributes ??
          new Map(triggerNames.map(name => [name, el.getAttribute(name)]));
        invokers.set(el, original);
        invokerOwners.set(el, {menu, attributes: original});
      }
      el.setAttribute('aria-haspopup', 'menu');
      el.setAttribute('aria-controls', menu.id);
      el.setAttribute('aria-expanded', String(menu.matches(':popover-open')));
    }
  }
  const usable = el => el && invokerOwners.get(el)?.menu === menu && invokers.has(el) && el.isConnected &&
    !el.matches(':disabled, [aria-disabled="true"]') && !el.closest('[hidden], [inert]') &&
    el.getClientRects().length > 0;
  function returnFocus() {
    const target = usable(opener) ? opener : [...invokers.keys()].find(usable);
    target?.focus();
  }
  function onInvokerClick(event) {
    const el = event.target.closest?.('[popovertarget]');
    if (!el || !invokers.has(el) || !usable(el) || menu.matches(':popover-open')) return;
    openingSources.set(menu, el);
    queueMicrotask(() => {
      if (openingSources.get(menu) === el) openingSources.delete(menu);
    });
  }
  function onBeforeToggle(event) {
    if (event.newState !== 'open') return;
    syncInvokers();
    const source = event.source ?? openingSources.get(menu);
    opener = usable(source) ? source : usable(active()) ? active() : null;
    openingSources.delete(menu);
  }
  syncInvokers();
  const invokerObserver = new document.defaultView.MutationObserver(syncInvokers);
  invokerObserver.observe(root, {childList:true,subtree:true,attributes:true,
    attributeFilter:['id','popovertarget','popovertargetaction']});
  root.addEventListener('click', onInvokerClick, true);
  menu.addEventListener('beforetoggle', onBeforeToggle);
  const ownedItems = () => [...menu.querySelectorAll(ITEM)].filter(el =>
    el.closest('[popover][data-syn-menu]') === menu);
  const enabled = () => ownedItems().filter((el) =>
    !el.matches(':disabled, [aria-disabled="true"], [hidden]') &&
    !el.closest('[hidden], [inert]') && el.getClientRects().length > 0);
  // Only explicitly mounted, DOM-nested auto popovers are submenus.
  // A popovertarget pointing to an unrelated overlay remains an ordinary action.
  const parentMenu = panel => panel.parentElement?.closest('[popover][data-syn-menu]');
  function submenu(item) {
    const id = item?.getAttribute('popovertarget');
    if (!id || item.getAttribute('popovertargetaction') === 'hide') return null;
    const child = root.getElementById(id);
    return child && mounted.has(child) && parentMenu(child) === menu ? child : null;
  }
  function closeHierarchy() {
    for (let panel = menu; panel && mounted.has(panel); panel = parentMenu(panel)) {
      if (panel.matches(':popover-open')) panel.hidePopover();
    }
  }
  let typed = '';
  let lastTyped = 0;

  function restoreItem(item, [role, tabindex]) {
    if (role === null) item.removeAttribute('role');
    else item.setAttribute('role', role);
    if (tabindex === null) item.removeAttribute('tabindex');
    else item.setAttribute('tabindex', tabindex);
  }
  function syncItems() {
    const current = new Set(ownedItems());
    for (const [item, attributes] of oldItems) {
      if (!current.has(item)) {
        restoreItem(item, attributes);
        oldItems.delete(item);
      }
    }
    for (const item of current) {
      if (oldItems.has(item)) continue;
      oldItems.set(item, [item.getAttribute('role'), item.getAttribute('tabindex')]);
      item.setAttribute('role', 'menuitem');
      item.setAttribute('tabindex', '-1');
    }
  }
  syncItems();
  menu.setAttribute('role', 'menu');
  const observer = new document.defaultView.MutationObserver(syncItems);
  observer.observe(menu, { childList: true, subtree: true, attributes: true,
    attributeFilter: ['data-syn-menu-item'] });

  function onToggle(event) {
    syncInvokers();
    if (event.newState === 'open') {
      typed = '';
      enabled()[0]?.focus();
    } else if (menu.contains(active())) {
      returnFocus();
    }
  }
  function onKeyDown(event) {
    if (event.target.closest?.('[popover][data-syn-menu]') !== menu) return;
    if (event.altKey || event.ctrlKey || event.metaKey ||
        event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
    const items = enabled();
    if (!items.length) return;
    const index = items.indexOf(active());
    const rtl = document.defaultView.getComputedStyle(menu).direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const backward = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (event.key === forward) {
      const item = items[index];
      const child = submenu(item);
      if (child) {
        event.preventDefault();
        if (!child.matches(':popover-open')) {
          openingSources.set(child, item);
          try { child.showPopover({source: item}); }
          finally { openingSources.delete(child); }
        }
      }
      return;
    }
    if ((event.key === backward || event.key === 'Escape') && mounted.has(parentMenu(menu))) {
      event.preventDefault();
      menu.hidePopover();
      returnFocus();
      return;
    }
    let next;
    switch (event.key) {
      case 'ArrowDown': next = (index + 1) % items.length; break;
      case 'ArrowUp': next = (index < 0 ? 0 : index + items.length - 1) % items.length; break;
      case 'Home': next = 0; break;
      case 'End': next = items.length - 1; break;
      case 'Tab':
        closeHierarchy();
        return; // Preserve native sequential focus navigation.
      default:
        if (event.key.length !== 1 || !/\S/u.test(event.key)) return;
        const now = Date.now();
        typed = now - lastTyped > 700 ? event.key : typed + event.key;
        lastTyped = now;
        const candidates = [...items.slice(index + 1), ...items.slice(0, index + 1)];
        const matches = (query) => candidates.find((item) =>
          item.textContent.trim().toLocaleLowerCase().startsWith(query.toLocaleLowerCase()));
        const found = matches(typed) ?? matches(event.key);
        if (found) {
          event.preventDefault();
          found.focus();
        }
        return;
    }
    event.preventDefault();
    items[next]?.focus();
  }
  function onCaptureClick(event) {
    const item = event.target.closest?.(ITEM);
    if (!item || item.closest('[popover][data-syn-menu]') !== menu) return;
    // Capture runs before a disabled link's own click listeners. A bubbling
    // handler would run too late to prevent application-side mutations.
    if (item.matches(':disabled, [aria-disabled="true"]')) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }
  function onClick(event) {
    const item = event.target.closest?.(ITEM);
    if (!item || item.closest('[popover][data-syn-menu]') !== menu) return;
    // The native invoker opens a mounted child after the click event. Do
    // not dismiss its parent. Ordinary leaf actions close the whole chain.
    if (submenu(item)) return;
    closeHierarchy();
  }

  menu.addEventListener('toggle', onToggle);
  menu.addEventListener('keydown', onKeyDown);
  menu.addEventListener('click', onCaptureClick, true);
  menu.addEventListener('click', onClick);
  // If enhancement starts after the popover has opened, no toggle event is
  // replayed. Establish the same initial focus as the normal opening path.
  if (menu.matches(':popover-open')) {
    typed = '';
    enabled()[0]?.focus();
  }
  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    observer.disconnect();
    invokerObserver.disconnect();
    openingSources.delete(menu);
    root.removeEventListener('click', onInvokerClick, true);
    menu.removeEventListener('beforetoggle', onBeforeToggle);
    mounted.delete(menu);
    menu.removeEventListener('toggle', onToggle);
    menu.removeEventListener('keydown', onKeyDown);
    menu.removeEventListener('click', onCaptureClick, true);
    menu.removeEventListener('click', onClick);
    for (const [el, attrs] of invokers) restoreInvoker(el, attrs);
    invokers.clear();
    if (oldRole === null) menu.removeAttribute('role');
    else menu.setAttribute('role', oldRole);
    for (const [item, attributes] of oldItems) restoreItem(item, attributes);
    oldItems.clear();
  };
  mounted.set(menu, dispose);
  return dispose;
}
