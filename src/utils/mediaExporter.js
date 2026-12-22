import * as MediaLibrary from 'expo-media-library';
import { Alert, Linking, Platform } from 'react-native';

export async function saveMediaToGallery({ photoUri, videoUri, mode }) {
  try {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso denegado', 'Necesitamos acceso a la galería para guardar tus obras.');
      return false;
    }

    const assets = [];

    if ((mode === 'photo' || mode === 'both') && photoUri) {
      const photoAsset = await MediaLibrary.createAssetAsync(photoUri);
      assets.push(photoAsset);
    }

    if ((mode === 'video' || mode === 'both') && videoUri) {
      const videoAsset = await MediaLibrary.createAssetAsync(videoUri);
      assets.push(videoAsset);
    }

    if (assets.length > 0) {
      await MediaLibrary.createAlbumAsync('Ivancapi LightPainter', assets, false);
      Alert.alert('¡Guardado!', 'Tus archivos ya están en la galería de tu móvil.');
      return true;
    }

    Alert.alert('Aviso', 'No había archivos listos para guardar.');
    return false;
  } catch (error) {
    Alert.alert('Error al guardar', error.message);
    return false;
  }
}

export function openDeviceGallery() {
  if (Platform.OS === 'ios') {
    Linking.openURL('photos-redirect://');
  } else {
    Linking.openURL('content://media/internal/images/media');
  }
}

