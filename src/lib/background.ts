// Controllo periodico in background (il sistema decide quando: di solito ogni qualche ora).
// Questo file va importato una volta all'avvio (lo fa src/app/_layout.tsx),
// perché defineTask deve stare fuori dai componenti React.
import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import { checkOffers } from './check';

export const TASK = 'sottosoglia-check-offers';

TaskManager.defineTask(TASK, async () => {
  try {
    await checkOffers(true);
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

export async function registerBackgroundCheck(): Promise<void> {
  try {
    const status = await BackgroundTask.getStatusAsync();
    if (status !== BackgroundTask.BackgroundTaskStatus.Available) return;
    if (!(await TaskManager.isTaskRegisteredAsync(TASK))) {
      await BackgroundTask.registerTaskAsync(TASK, { minimumInterval: 4 * 60 }); // minuti
    }
  } catch {
    // in Expo Go o su simulatore può non essere disponibile: l'app controlla comunque all'apertura
  }
}
