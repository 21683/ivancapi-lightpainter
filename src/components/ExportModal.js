import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';

export default function ExportModal({ visible, onSavePhoto, onSaveVideo, onSaveBoth, onDiscard }) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>CAPTURA FINALIZADA</Text>
          <Text style={styles.subtitle}>
            Elige qué archivos quieres guardar en la galería de tu móvil:
          </Text>

          <TouchableOpacity style={[styles.btn, styles.bothBtn]} onPress={onSaveBoth}>
            <Text style={styles.darkText}>★ GUARDAR AMBOS (FOTO + VÍDEO)</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.btn, styles.optionBtn]} onPress={onSavePhoto}>
            <Text style={styles.btnText}>🖼️ GUARDAR SOLO FOTO FINAL</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.btn, styles.optionBtn]} onPress={onSaveVideo}>
            <Text style={styles.btnText}>🎬 GUARDAR SOLO VÍDEO DEL PROCESO</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.discardBtn} onPress={onDiscard}>
            <Text style={styles.discardText}>Descartar y volver</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.borderRadius,
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  title: { color: COLORS.primary, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: COLORS.textMuted, fontSize: 13, textAlign: 'center', marginBottom: 6 },
  btn: {
    height: SIZES.buttonHeight,
    borderRadius: SIZES.borderRadius,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bothBtn: { backgroundColor: COLORS.success },
  optionBtn: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.primary },
  btnText: { color: COLORS.text, fontWeight: '700', fontSize: 13 },
  darkText: { color: COLORS.background, fontWeight: '800', fontSize: 13 },
  discardBtn: { marginTop: 6, padding: 10, alignItems: 'center' },
  discardText: { color: COLORS.textMuted, fontSize: 13 },
});

