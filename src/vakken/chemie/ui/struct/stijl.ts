// Gedeelde klassen voor de structuurtekeningen: licht en donker via Tailwind, accent = currentColor van de kaart.
export const AS = 'stroke-slate-500 dark:stroke-slate-400'
export const RASTER = 'stroke-slate-200 dark:stroke-slate-700'
export const TXT = 'fill-slate-700 dark:fill-slate-200'
export const TXT_ZWAK = 'fill-slate-500 dark:fill-slate-400'
export const LIJN = 'stroke-slate-800 dark:stroke-slate-100'
export const ACCENT = 'stroke-cyan-600 dark:stroke-cyan-400'
export const ACCENT_VUL = 'fill-cyan-600 dark:fill-cyan-400'
export const ROOD = 'stroke-rose-600 dark:stroke-rose-400'
export const ROOD_VUL = 'fill-rose-600 dark:fill-rose-400'
export const FIGUUR = 'mx-auto w-full max-w-lg'

/** Getal met komma, voor aslabels. */
export const getal = (x: number) => String(Number(x.toPrecision(6))).replace('.', ',').replace('-', '−')
