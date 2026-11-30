import { useToast } from '../lib/toast';
import './Toaster.css';

export function Toaster() {
  const t = useToast();
  return (
    <div className="toaster" role="status" aria-live="polite">
      {t && (
        <div className="toast" key={t.id}>
          <span className="toast__dot" aria-hidden="true" />
          {t.msg}
        </div>
      )}
    </div>
  );
}
