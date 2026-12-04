import { useState, type MouseEvent } from 'react';
import {
  getSavedTheme,
  saveTheme,
  type ThemePreference,
} from '../theme';
import { deleteMyGameData } from '../api';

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
  /** Optional override for the built-in account data deletion action. */
  onDeleteData?: () => void | Promise<void>;
  /** Called after the user's game data has been successfully deleted. */
  onDeleted?: () => void;
  /** Retain compatibility with callers that supply additional settings props. */
  [key: string]: unknown;
}

export function SettingsPage(props: SettingsPageProps) {
  const [theme, setTheme] = useState<ThemePreference>(() => getSavedTheme());
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deleteNote, setDeleteNote] = useState('');

  const returnAction = props.onBack ?? props.onClose;
  const returnLabel = props.returnLabel ?? 'Return';
  const homeAction = typeof props.onHome === 'function' ? props.onHome : undefined;
  const showHome = props.showHome ?? Boolean(homeAction);
  const canManageData = typeof props.onDeleted === 'function' || typeof props.onDeleteData === 'function';

  const selectTheme = (nextTheme: ThemePreference) => {
    setTheme(nextTheme);
    saveTheme(nextTheme);
  };

  const deleteData = async () => {
    if (deleting) return;

    setDeleting(true);
    setDeleteError('');
    setDeleteNote('');

    try {
      if (props.onDeleteData) {
        await props.onDeleteData();
        setDeleteNote('Your saved game data has been deleted.');
      } else {
        const result = await deleteMyGameData();
        if (!result.deleted) {
          throw new Error(result.note || 'Your game data could not be deleted.');
        }
        setDeleteNote(result.note);
      }

      setConfirmDelete(false);
      props.onDeleted?.();
    } catch (cause) {
      setDeleteError(cause instanceof Error ? cause.message : 'Your game data could not be deleted. Try again.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="settings-shell" aria-labelledby="settings-title">
      <header className="settings-header">
        <div className="wordmark" aria-label="fontWars">
          <span className="wordmark-regular">font</span>
          <span className="wordmark-bold">Wars</span>
        </div>
      </header>

      <div className="settings-content">
        <section className="settings-intro" aria-labelledby="settings-title">
          <h1 id="settings-title">Settings</h1>
          <p>Make fontWars feel right for you.</p>
        </section>

        <section className="settings-section" aria-labelledby="appearance-title">
          <div className="settings-section-copy">
            <h2 id="appearance-title">Appearance</h2>
            <p>Choose the look that works best for you.</p>
          </div>
          <div className="settings-theme-options" role="group" aria-label="Appearance theme">
            <button
              type="button"
              aria-pressed={theme === 'light'}
              onClick={() => selectTheme('light')}
            >
              Light
            </button>
            <button
              type="button"
              aria-pressed={theme === 'dark'}
              onClick={() => selectTheme('dark')}
            >
              Dark
            </button>
          </div>
        </section>

        {canManageData && (
          <section className="settings-section settings-data-section" aria-labelledby="data-title">
            <div className="settings-section-copy">
              <h2 id="data-title">Manage my data</h2>
              <p>Delete your saved profile, game sessions, streaks, and leaderboard entries. Anonymous community totals and Reddit comments are not removed.</p>
              {deleteNote && <p className="settings-success" role="status">{deleteNote}</p>}
              {deleteError && <p className="settings-error" role="alert">{deleteError}</p>}
            </div>

            {!confirmDelete ? (
              <button
                type="button"
                className="danger-outline-button"
                onClick={() => {
                  setDeleteError('');
                  setDeleteNote('');
                  setConfirmDelete(true);
                }}
              >
                Delete my data
              </button>
            ) : (
              <div className="settings-delete-confirm" role="group" aria-label="Confirm data deletion">
                <p>This cannot be undone. Delete your saved fontWars data?</p>
                <div className="settings-delete-actions">
                  <button
                    type="button"
                    className="danger-outline-button"
                    disabled={deleting}
                    onClick={() => void deleteData()}
                  >
                    {deleting ? 'Deleting…' : 'Confirm deletion'}
                  </button>
                  <button
                    type="button"
                    className="text-button"
                    disabled={deleting}
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      <footer className="settings-actions" aria-label="Settings navigation">
        {returnAction && (
          <button type="button" className="settings-return-button" onClick={returnAction}>
            {returnLabel}
          </button>
        )}
        {showHome && homeAction && (
          <button type="button" className="settings-home-button" onClick={homeAction}>
            Home
          </button>
        )}
      </footer>
    </main>
  );
}

export default SettingsPage;
