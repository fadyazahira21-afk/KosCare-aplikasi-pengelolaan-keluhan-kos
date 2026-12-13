import { Alert, Platform } from 'react-native';

// Alert.alert tidak punya tombol di web, jadi dibedakan per platform
export function konfirmasi(judul: string, pesan: string, labelYa: string, onYa: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(pesan)) onYa();
    return;
  }
  Alert.alert(judul, pesan, [
    { text: 'Batal', style: 'cancel' },
    { text: labelYa, style: 'destructive', onPress: onYa },
  ]);
}
