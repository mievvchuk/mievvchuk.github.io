import { Component, type ReactNode } from 'react';
import controls from './controls.module.css';

interface Props {
  children: ReactNode;
  /** Замінює повідомлення про помилку. */
  fallback?: ReactNode;
  onError?: () => void;
}

/** Помилка в одному вікні не закриває весь робочий стіл. */
export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (this.props.fallback !== undefined) return this.props.fallback;
    return (
      <div role="alert" style={{ padding: 20, display: 'grid', gap: 12, justifyItems: 'start' }}>
        <p>Не вдалося відкрити вміст вікна. Перевірте з’єднання й перезавантажте сторінку.</p>
        <button type="button" className={controls.button} onClick={() => location.reload()}>
          Перезавантажити
        </button>
      </div>
    );
  }
}
