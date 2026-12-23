import type { GeneratedNewsItem } from '../../types';
import styles from './NewsFeed.module.css';

export interface NewsFeedProps {
  items: GeneratedNewsItem[];
}

/** A short "breaking news" ticker of the most recent generated news items, newest first. */
export function NewsFeed({ items }: NewsFeedProps) {
  if (items.length === 0) return null;

  return (
    <section className={styles.feed} aria-label="Latest news">
      <h2 className={styles.heading}>📰 Latest news</h2>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.id} className={styles.item}>
            {item.text}
          </li>
        ))}
      </ul>
    </section>
  );
}
