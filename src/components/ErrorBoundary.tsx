import { Component, type ReactNode } from 'react';
import styles from './ErrorBoundary.module.css';

export interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Last-resort safety net for the whole app. React's default for an uncaught
 * render/effect error with no boundary above it is to unmount the entire
 * tree, leaving a blank page with nothing visible unless someone opens the
 * console — this shows a plain recovery message instead.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown): void {
    console.error('Unhandled error in Guinea Pig Santa Tracker:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className={styles.fallback} role="alert">
          <h1>🐹 Something went wrong</h1>
          <p>Please try reloading the page.</p>
        </div>
      );
    }
    return this.props.children;
  }
}
