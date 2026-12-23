import type { AssetManifest, Character } from '../../types';
import { resolveAsset } from '../../utils/resolveAsset';
import styles from './CharacterProfile.module.css';

export interface CharacterProfileProps {
  character: Character;
  assetManifest: AssetManifest;
}

export function CharacterProfile({ character, assetManifest }: CharacterProfileProps) {
  return (
    <article className={styles.card}>
      <img
        className={styles.portrait}
        src={resolveAsset(assetManifest, character.imageAssetKey)}
        alt={`Portrait of ${character.name}`}
        width={72}
        height={72}
      />
      <div>
        <h3 className={styles.name}>{character.name}</h3>
        <p className={styles.role}>{character.role}</p>
        <p className={styles.bio}>{character.biography}</p>
        {character.funFacts.length > 0 ? (
          <ul className={styles.funFacts}>
            {character.funFacts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
