/** A single stop on the journey's predefined route. Generic — no guinea-pig content lives here. */
export interface RouteStop {
  /** Stable unique identifier, e.g. "tokyo-jp". */
  id: string;
  /** 0-based position in the route. Must be unique and contiguous. */
  order: number;
  city: string;
  country: string;
  /** ISO 3166-1 alpha-2 code, e.g. "JP". */
  countryCode: string;
  latitude: number;
  longitude: number;
  /** Seconds from journey start when the sleigh arrives at this stop. */
  arrivalOffsetSeconds: number;
  /** Seconds from journey start when the sleigh departs this stop. Equal to arrival for a pass-through stop. */
  departureOffsetSeconds: number;
  /** Short human-readable description shown in the location panel. */
  description: string;
  /** IDs of events associated with this stop, if any. */
  eventIds: string[];
}

export interface RouteValidationError {
  code:
    | 'INVALID_COORDINATES'
    | 'DUPLICATE_ORDER'
    | 'DUPLICATE_ID'
    | 'NON_SEQUENTIAL_ORDER'
    | 'INVALID_TIMING'
    | 'TIMING_OUT_OF_BOUNDS'
    | 'TIMING_NOT_MONOTONIC'
    | 'EMPTY_ROUTE';
  message: string;
  stopId?: string;
}

export interface RouteValidationResult {
  valid: boolean;
  errors: RouteValidationError[];
}
