/** Builds the DOM element used for the sleigh marker on the map — a plain helper, not a React component, since Mapbox GL markers are imperative DOM elements. */
export function createSantaMarkerElement(iconUrl: string, label: string): HTMLDivElement {
  const el = document.createElement('div');
  el.className = 'santa-marker';
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', label);
  el.style.width = '44px';
  el.style.height = '44px';
  el.style.backgroundImage = `url(${iconUrl})`;
  el.style.backgroundSize = 'contain';
  el.style.backgroundRepeat = 'no-repeat';
  el.style.backgroundPosition = 'center';
  el.style.filter = 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))';
  return el;
}
