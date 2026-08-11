import { DashboardHeader } from './features/DashboardHeader';
import { SettingsForm } from './features/SettingsForm';
import styles from './App.module.css';

export default function App() {
  return (
    <div className={styles.app}>
      <DashboardHeader />
      <main className={styles.main}>
        <SettingsForm />
      </main>
    </div>
  );
}
