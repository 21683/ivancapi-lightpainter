import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';

export default function MainControls({
  isCameraActive,
  isRecording,
  onToggleCamera,
  onStartRecord,
  onStopRecord,
  onClearTrails,
  onOpenGallery,
}) {
  return (
    <View style={styles.container}>
      {/* Fila superior: Acción principal de grabación y limpieza */}
      <View style={styles.row}>
        {!isRecording ? (
          <TouchableOpacity
            style={[styles.btn, styles.recordBtn, !isCameraActive && styles.disabled]}
            onPress={onStartRecord}
            disabled={!isCameraActive}
          >
            <Text style={styles.btnText}>● GRABAR</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.btn, styles.stopBtn]} onPress={onStopRecord}>
            <Text style={styles.btnText}>■ DETENER</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.btn, styles.secondaryBtn, !isCameraActive && styles.disabled]}
          onPress={onClearTrails}
          disabled={!isCameraActive}
        >
          <Text style={styles.btnText}>LIMPIAR</Text>
        </TouchableOpacity>
      </View>

      {/* Fila inferior: Activar Cámara y Galería */}
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.btn, isCameraActive ? styles.activeCamBtn : styles.primaryBtn]}
          onPress={onToggleCamera}
        >
          <Text style={[styles.btnText, !isCameraActive && styles.darkText]}>
            {isCameraActive ? 'APAGAR CÁMARA' : 'ACTIVAR CÁMARA'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.btn, styles.secondaryBtn]} onPress={onOpenGallery}>
          <Text style={styles.btnText}>GALERÍA</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SIZES.padding,
    backgroundColor: COLORS.surfaceTransparent,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  btn: {
    flex: 1,
    height: SIZES.buttonHeight,
    borderRadius: SIZES.borderRadius,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtn: { backgroundColor: COLORS.primary },
  activeCamBtn: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.primary },
  recordBtn: { backgroundColor: COLORS.record },
  stopBtn: { backgroundColor: '#FF9100' },
  secondaryBtn: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  disabled: { opacity: 0.4 },
  btnText: { color: COLORS.text, fontWeight: '700', fontSize: 13, letterSpacing: 0.5 },
  darkText: { color: COLORS.background },
});

