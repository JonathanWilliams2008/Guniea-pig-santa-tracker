import { routeStops } from './route';

/** The canonical, shared route for the journey, sorted by stop order. */
export const route = [...routeStops].sort((a, b) => a.order - b.order);

export { routeStops };
