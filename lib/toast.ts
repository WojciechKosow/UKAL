/* Prosty globalny toast: dowolny komponent woła toast('…'), a <Toast/> w layoucie go pokazuje. */
export const TOAST_EVENT = 'ukal:toast';

export function toast(msg: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<string>(TOAST_EVENT, { detail: msg }));
}
