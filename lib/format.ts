export const zl = (n: number) => Math.round(n).toLocaleString('pl-PL').replace(/,/g, ' ') + ' zł';

export const fmtDate = (s: string | number | Date, o?: Intl.DateTimeFormatOptions) =>
  new Date(s).toLocaleDateString('pl-PL', o || { day: 'numeric', month: 'long' });

export const fmtTime = (s: string | number | Date) => new Date(s).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });

/** Inicjały: "Anna Kowalska" → "AK". */
export const ini = (n: string) =>
  n
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => x[0])
    .join('')
    .toUpperCase();

export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Restartuje animację CSS (np. .shake) na elemencie. */
export function replayClass(el: HTMLElement | null, cls: string) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

/** Zmniejsza zdjęcie z pliku do data-URL JPEG (dłuższy bok = max). */
export function shrinkImage(f: File, max: number, q: number): Promise<string | null> {
  return new Promise((res) => {
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const c = document.createElement('canvas');
        const sc = Math.min(1, max / Math.max(im.width, im.height));
        c.width = Math.round(im.width * sc);
        c.height = Math.round(im.height * sc);
        c.getContext('2d')!.drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', q));
      };
      im.onerror = () => res(null);
      im.src = r.result as string;
    };
    r.readAsDataURL(f);
  });
}
