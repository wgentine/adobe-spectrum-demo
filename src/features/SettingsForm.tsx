import { useState } from 'react';
import { Button } from '../components/Button';
import styles from './SettingsForm.module.css';

export function SettingsForm() {
  const [displayName, setDisplayName] = useState('Alex Rivera');
  const [status, setStatus] = useState<string | null>(null);

  function handleSave() {
    setStatus(`Saved settings for ${displayName}.`);
  }

  function handleCancel() {
    setDisplayName('Alex Rivera');
    setStatus('Changes discarded.');
  }

  return (
    <section className={styles.section}>
      <div className={styles.intro}>
        <h2 className={styles.title}>Account settings</h2>
        <p className={styles.description}>
          Update profile details used across shared Adobe product surfaces.
        </p>
      </div>

      <div className={styles.form}>
        <label className={styles.label} htmlFor="display-name">
          Display name
          <input
            id="display-name"
            className={styles.input}
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
          />
        </label>

        <div className={styles.actions}>
          <Button variant="secondary" size="sm" onClick={handleCancel}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Save changes
          </Button>
        </div>
      </div>

      {status ? <p className={styles.status}>{status}</p> : null}
    </section>
  );
}
