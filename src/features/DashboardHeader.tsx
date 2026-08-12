import { Button } from '../components/Button';
import styles from './DashboardHeader.module.css';

export function DashboardHeader() {
  return (
    <header className={styles.header}>
      <div>
        <p className={styles.eyebrow}>Projects</p>
        <h1 className={styles.title}>Creative Cloud dashboard</h1>
      </div>
      <div className={styles.actions}>
        <Button variant="secondary" size="sm">
          Export
        </Button>
        <Button variant="primary" size="lg">
          Create
        </Button>
      </div>
    </header>
  );
}
