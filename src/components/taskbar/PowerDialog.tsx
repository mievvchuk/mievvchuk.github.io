import { Power, RotateCcw } from 'lucide-react';
import { useEffect, useRef } from 'react';
import controls from '@/components/ui/controls.module.css';
import { Logo } from '@/components/ui/Logo';
import { useSystem } from '@/stores/useSystem';
import styles from './PowerDialog.module.css';

export function PowerDialog({ onCancel }: { onCancel: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const shutDown = () => {
    dialog.current?.close();
    useSystem.getState().setPhase('shutdown');
  };

  const restart = () => {
    history.replaceState(null, '', location.pathname + location.search);
    location.reload();
  };

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="power-title" onClose={onCancel}>
      <header>
        <h2 id="power-title">Вимкнення комп’ютера</h2>
        <Logo size={30} />
      </header>
      <div className={styles.actions}>
        <button type="button" onClick={shutDown} className={styles.off}>
          <span>
            <Power size={24} aria-hidden />
          </span>
          Вимкнути
        </button>
        <button type="button" onClick={restart} className={styles.restart}>
          <span>
            <RotateCcw size={24} aria-hidden />
          </span>
          Перезавантажити
        </button>
      </div>
      <footer>
        <button type="button" className={controls.button} onClick={() => dialog.current?.close()}>
          Скасувати
        </button>
      </footer>
    </dialog>
  );
}
