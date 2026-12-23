export interface Character {
  id: string;
  name: string;
  role: string;
  biography: string;
  funFacts: string[];
  /** Humorous personality blurb, optional. */
  personality?: string;
  /** Logical key into the asset manifest, e.g. "characters.santa". */
  imageAssetKey: string;
  displayOrder: number;
  isActive: boolean;
}
