export const NIGHT = 'night'

/** Runs before anything is drawn, so that the picture never opens on the wrong hour. */
export const nightScript = `{const h=new Date().getHours();if(h>=20||h<7)document.documentElement.classList.add('${NIGHT}')}`
