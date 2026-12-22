import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';

export default function SettingsDrawer({
  visible,
  onClose,
  threshold,
  setThreshold,
  exposure,
  setExposure,
  isLocked,
  onToggleLock,
}) {
  if (!visible) return null;

  const adjustValue = (current, delta, min, max, setter) => {
    const next = Math.min(max, Math.max(min, Number((current + delta).toFixed(2))));
    setter(next);
  };

  return (
    <View style={styles.drawer}>
      <View style={styles.header}>
        <Text style={styles.title}>AJUSTES DE CAPTURA</Text>
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.closeText}>✕ CERRAR</Text>
        </TouchableOpacity>
      </View>

      {/* Control 1: Umbral de Luz (Filtro Anti-Silueta) */}
      <View style={styles.controlRow}>
        <View>
          <Text style={styles.label}>Umbral de Luz (Anti-Silueta)</Text>
          <Text style={styles.hint}>Sube el valor si tu cuerpo deja rastro</Text>
        </View>
        <View style={styles.stepper}>
          <TouchableOpacity style={styles.stepBtn} onPress={() => adjustValue(threshold, -0.05, 0.1, 0.95, setThreshold)}>
            <Text style={styles.stepText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.valueText}>{Math.round(threshold * 100)}%</Text>
          <TouchableOpacity style={styles.stepBtn} onPress={() => adjustValue(threshold, 0.05, 0.1, 0.95, setThreshold)}>
            <Text style={styles.stepText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Control 2: Compensación de Exposición */}
      <View style={styles.controlRow}>
        <View>
          <Text style={styles.label}>Exposición de Escena</Text>
          <Text style={styles.hint}>Oscurece el fondo antes de pintar</Text>
        </View>
        <View style={styles.stepper}>
          <TouchableOpacity style={styles.stepBtn} onPress={() => adjustValue(exposure, -0.5, -2.0, 2.0, setExposure)}>
            <Text style={styles.stepText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.valueText}>{exposure > 0 ? `+${exposure}` : exposure} EV</Text>
          <TouchableOpacity style={styles.stepBtn} onPress={() => adjustValue(exposure, 0.5, -2.0, 2.0, setExposure)}>
            <Text style={styles.stepText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Control 3: Bloqueo AE/AF */}
      <TouchableOpacity
        style={[styles.lockBtn, isLocked && styles.lockBtnActive]}
        onPress={onToggleLock}
      >
        <Text style={styles.lockText}>
          {isLocked ? '🔒 EXPOSICIÓN Y ENFOQUE BLOQUEADOS' : '🔓 BLOQUEAR EXPOSICIÓN MANUALMENTE'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  drawer: {
    position: 'absolute',
    top: 90,
    left: 16,
    right: 16,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.borderRadius,
    padding: SIZES.padding,
    borderWidth: 1,
    borderColor: COLORS.primary,
    zIndex: 20,
    gap: 14,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: COLORS.primary, fontWeight: '800', fontSize: 13 },
  closeText: { color: COLORS.textMuted, fontWeight: '700', fontSize: 12 },
  controlRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: COLORS.text, fontWeight: '600', fontSize: 14 },
  hint: { color: COLORS.textMuted, fontSize: 11 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stepText: { color: COLORS.primary, fontSize: 18, fontWeight: '700' },
  valueText: { color: COLORS.text, fontWeight: '700', minWidth: 48, textAlign: 'center' },
  lockBtn: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  lockBtnActive: { borderColor: COLORS.success, backgroundColor: 'rgba(0, 230, 118, 0.12)' },
  lockText: { color: COLORS.text, fontWeight: '700', fontSize: 12 },
});

