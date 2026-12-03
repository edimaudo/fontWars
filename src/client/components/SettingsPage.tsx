import { useState, type MouseEvent } from 'react';
import {
  getSavedTheme,
  saveTheme,
  type ThemePreference,
} from '../theme';

export interface SettingsPageProps {
  /** Return to the screen that opened Settings. */
  onBack?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Alias used by the splash and game entrypoints. */
  onClose?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Optional navigation back to the app landing screen. */
  onHome?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Optional explicit label for the primary footer action. */
  returnLabel?: string;
  /** Hide the Home action when Settings is opened from the landing screen. */
  showHome?: boolean;
  /** Optional data-clearing callback supplied by the host screen. */
  onDeleteData?: () => void | Promise<void>;
  /** Additional caller props are tolerated to keep this component compatible
   * with the existing splash/game entrypoint while those callers are migrated. */
  [key: string]: unknown;
}

export function SettingsPage(props: SettingsPageProps) {
  const [theme, setTheme] = useState<ThemePreference>(() => getSavedTheme());
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const returnAction = props.onBack ?? props.onClose;
  const returnLabel = props.returnLabel ?? 'Return';
  const homeAction = typeof props.onHome === 'function' ? props.onHome : undefined;
  const showHome = props.showHome ?? Boolean(homeAction);

  const selectTheme = (nextTheme: ThemePreference) => {
    setTheme(nextTheme);
    saveTheme(nextTheme);
  };

  const deleteData = async () => {
    if (typeof props.onDeleteData !== 'function') return;
    setDeleting(true);
    try {
      await props.onDeleteData();
      setConfirmDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="settings-shell" aria-labelledby="settings-title">
      <header className="settings-header">
        <div className="settings-wordmark" aria-label="fontWars">
          <span>font</span><strong>Wars</strong>
        </div>
        <h1 id="settings-title">Settings</h1>
      </header>

      <div className="settings-content">
        <section className="settings-card" aria-labelledby="appearance-title">
          <div className="settings-card-copy">
            <h2 id="appearance-title">Appearance</h2>
            <p>Choose how fontWars looks on this device.</p>
          </div>
          <div className="settings-theme-toggle" role="group" aria-label="Appearance theme">
            <button
              type="button"
              className={theme === 'light' ? 'is-selected' : ''}
              aria-pressed={theme === 'light'}
              onClick={() => selectTheme('light')}
            >
              Light
            </button>
            <button
              type="button"
              className={theme === 'dark' ? 'is-selected' : ''}
              aria-pressed={theme === 'dark'}
              onClick={() => selectTheme('dark')}
            >
              Dark
            </button>
          </div>
        </section>

        <section className="settings-card" aria-labelledby="data-title">
          <div className="settings-card-copy">
            <h2 id="data-title">Manage my data</h2>
            <p>Game data is used to maintain your progress and statistics.</p>
          </div>
          {typeof props.onDeleteData === 'function' && (
            <div className="settings-data-action">
              {!confirmDelete ? (
                <button type="button" className="settings-danger-button" onClick={() => setConfirmDelete(true)}>
                  Delete my data
                </button>
              ) : (
                <div className="settings-delete-confirm" role="group" aria-label="Confirm data deletion">
                  <p>This action cannot be undone. Delete your saved game data?</p>
                  <button type="button" className="settings-danger-button" disabled={deleting} onClick={() => void deleteData()}>
                    {deleting ? 'Deleting…' : 'Confirm deletion'}
                  </button>
                  <button type="button" className="settings-secondary-button" disabled={deleting} onClick={() => setConfirmDelete(false)}>
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      <footer className="settings-footer">
        {returnAction && (
          <button type="button" className="settings-primary-button" onClick={returnAction}>
            {returnLabel}
          </button>
        )}
        {showHome && homeAction && (
          <button type="button" className="settings-secondary-button" onClick={homeAction}>
            Home
          </button>
        )}
      </footer>
    </main>
  );
}

export default SettingsPage;
