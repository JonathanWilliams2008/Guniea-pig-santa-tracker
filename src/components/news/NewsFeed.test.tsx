import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { GeneratedNewsItem } from '../../types';
import { NewsFeed } from './NewsFeed';

describe('NewsFeed', () => {
  it('renders nothing when there are no items', () => {
    const { container } = render(<NewsFeed items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders each item\'s text', () => {
    const items: GeneratedNewsItem[] = [
      { id: 'a', templateId: 't1', text: 'First headline', occursAtSeconds: 20 },
      { id: 'b', templateId: 't2', text: 'Second headline', occursAtSeconds: 10 },
    ];
    render(<NewsFeed items={items} />);
    expect(screen.getByText('First headline')).toBeInTheDocument();
    expect(screen.getByText('Second headline')).toBeInTheDocument();
  });
});
