import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';

export async function copyCodeToClipboard(code: string): Promise<void> {
  await Clipboard.setStringAsync(code);
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}
