import { trapFocus, announce } from './accessibility.js';
import { ensureStylesheet } from './css.js';

ensureStylesheet('components.css');

let sequence = 0;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

export function confirmDialog({
  title = 'Confirm',
  message = 'Are you sure?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  danger = false,
  onConfirm,
  onCancel,
} = {}) {
  sequence += 1;
  const id = `webux-confirm-${sequence}`;
  const backdrop = el('div', 'webux-confirm-backdrop');
  const dialog = el('div', 'webux-confirm-dialog');
  dialog.id = id;
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', `${id}-title`);
  const heading = el('h5', 'mb-3', title);
  heading.id = `${id}-title`;
  const text = el('p', 'mb-4', message);
  const actions = el('div', 'd-flex justify-content-end gap-2');
  const cancel = el('button', 'btn btn-secondary', cancelText);
  const confirm = el('button', `btn ${danger ? 'btn-danger' : 'btn-primary'}`, confirmText);
  cancel.type = confirm.type = 'button';

  let trap;
  const close = result => {
    trap?.restore();
    backdrop.remove();
    if (result) onConfirm?.();
    else onCancel?.();
  };
  cancel.addEventListener('click', () => close(false));
  confirm.addEventListener('click', () => close(true));
  backdrop.addEventListener('mousedown', event => { if (event.target === backdrop) close(false); });

  actions.append(cancel, confirm);
  dialog.append(heading, text, actions);
  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);
  trap = trapFocus(dialog);
  return { close: () => close(false), confirm: () => close(true) };
}

export function drawer({ title = '', body = '', placement = 'end', onClose } = {}) {
  if (!['start', 'end'].includes(placement)) throw new TypeError('Drawer placement must be start or end.');
  sequence += 1;
  const root = el('aside', `webux-drawer webux-drawer-${placement}`);
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  const header = el('div', 'd-flex align-items-center justify-content-between mb-3');
  const heading = el('h5', 'mb-0', title);
  const close = el('button', 'btn-close');
  close.setAttribute('aria-label', 'Close');
  close.type = 'button';
  const bodyElement = el('div', 'webux-drawer-body');
  bodyElement.textContent = body;

  let trap;
  const destroy = () => {
    trap?.restore();
    root.remove();
    onClose?.();
  };
  close.addEventListener('click', destroy);
  header.append(heading, close);
  root.append(header, bodyElement);
  document.body.appendChild(root);
  trap = trapFocus(root);
  return { close: destroy, element: root };
}

export function commandPalette({ items = [], placeholder = 'Search commands...', onSelect } = {}) {
  if (!Array.isArray(items)) throw new TypeError('Command palette items must be an array.');
  sequence += 1;
  const root = el('div', 'webux-command-palette');
  const panel = el('div', 'webux-command-panel');
  const input = el('input', 'form-control form-control-lg');
  input.type = 'search';
  input.placeholder = placeholder;
  input.setAttribute('aria-label', placeholder);
  const list = el('div', 'list-group mt-2');

  let visible = [];
  const render = () => {
    list.replaceChildren();
    visible.forEach((item, index) => {
      const option = el('button', 'list-group-item list-group-item-action');
      option.type = 'button';
      option.textContent = item.label;
      option.dataset.index = String(index);
      option.addEventListener('click', () => select(item));
      list.appendChild(option);
    });
  };
  const select = item => {
    onSelect?.(item);
    root.remove();
  };
  input.addEventListener('input', () => {
    const query = input.value.trim().toLowerCase();
    visible = items.filter(item => `${item.label} ${item.description || ''}`.toLowerCase().includes(query));
    render();
  });
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape') root.remove();
  });
  root.addEventListener('mousedown', event => { if (event.target === root) root.remove(); });
  panel.append(input, list);
  root.appendChild(panel);
  document.body.appendChild(root);
  visible = items;
  render();
  input.focus();
  return { close: () => root.remove(), element: root };
}

export function banner(container, { message = '', variant = 'info', dismissible = true, action } = {}) {
  const root = typeof container === 'string' ? document.querySelector(container) : container;
  if (!root) throw new Error('Banner container was not found.');
  const bannerElement = el('div', `alert alert-${variant}${dismissible ? ' alert-dismissible' : ''} mb-3`);
  bannerElement.setAttribute('role', variant === 'danger' ? 'alert' : 'status');
  const messageElement = el('span', '', message);
  bannerElement.appendChild(messageElement);
  if (action) {
    const button = el('button', 'btn btn-sm btn-link ms-2 p-0 align-baseline', action.label);
    button.type = 'button';
    button.addEventListener('click', () => action.handler?.());
    bannerElement.appendChild(button);
  }
  if (dismissible) {
    const close = el('button', 'btn-close');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close');
    close.addEventListener('click', () => bannerElement.remove());
    bannerElement.appendChild(close);
  }
  root.appendChild(bannerElement);
  announce(message, variant === 'danger' ? 'assertive' : 'polite');
  return { close: () => bannerElement.remove(), element: bannerElement };
}
