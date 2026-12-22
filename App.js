import React, { useState, useRef } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import CameraCanvas from './src/components/CameraCanvas';
import MainControls from './src/components/MainControls';
import SettingsDrawer from './src/components/SettingsDrawer';
import ExportModal from './src/components/ExportModal';
import { saveMediaToGallery, openDeviceGallery } from './src/utils/mediaExporter';
import { COLORS } from './src/constants/theme';

export default function App() {
  const cameraCanvasRef = useRef(null);

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [exportModalVisible, setExportModalVisible] = useState(false);

  // Parámetros de ajuste fino
  const [threshold, setThreshold] = useState(0.45);
  const [exposure, setExposure] = useState(-0.5);
  const [isLocked, setIsLocked] = useState(false);

  // Archivos generados tras detener
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [capturedVideo, setCapturedVideo] = useState(null);

  const handleToggleCamera = () => {
    if (isRecording) return;
    setIsCameraActive((prev) => !prev);
  };

  const handleStartRecord = async () => {
    setIsLocked(true); // Bloqueamos exposición automáticamente al empezar
    setIsRecording(true);
    setCapturedPhoto(null);
    setCapturedVideo(null);

    if (cameraCanvasRef.current) {
      cameraCanvasRef.current.onVideoReady = (videoPath) => {
        setCapturedVideo(videoPath);
      };
      await cameraCanvasRef.current.startCapture();
    }
  };

  const handleStopRecord = async () => {
    setIsRecording(false);
    if (cameraCanvasRef.current) {
      const photoPath = await cameraCanvasRef.current.stopCapture();
      setCapturedPhoto(photoPath);
    }
    setExportModalVisible(true);
  };

  const handleClearTrails = () => {
    if (cameraCanvasRef.current) {
      cameraCanvasRef.current.clearTrails();
    }
  };

  const handleExport = async (mode) => {
    await saveMediaToGallery({
      photoUri: capturedPhoto,
      videoUri: capturedVideo,
      mode,
    });
    setExportModalVisible(false);
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />

      {/* Botón superior derecho para abrir el submenú */}
      <TouchableOpacity style={styles.menuBtn} onPress={() => setMenuOpen((prev) => !prev)}>
        <Text style={styles.menuBtnText}>⚙ AJUSTES</Text>
      </TouchableOpacity>

      {/* Submenú desplegable */}
      <SettingsDrawer
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        threshold={threshold}
        setThreshold={setThreshold}
        exposure={exposure}
        setExposure={setExposure}
        isLocked={isLocked}
        onToggleLock={() => setIsLocked((prev) => !prev)}
      />

      {/* Visor principal de cámara + trazas */}
      <View style={styles.viewport}>
        <CameraCanvas
          ref={cameraCanvasRef}
          isActive={isCameraActive}
          isRecording={isRecording}
          threshold={threshold}
          exposure={exposure}
          isLocked={isLocked}
        />
      </View>

      {/* Tus 5 botones principales */}
      <MainControls
        isCameraActive={isCameraActive}
        isRecording={isRecording}
        onToggleCamera={handleToggleCamera}
        onStartRecord={handleStartRecord}
        onStopRecord={handleStopRecord}
        onClearTrails={handleClearTrails}
        onOpenGallery={openDeviceGallery}
      />

      {/* Modal al finalizar: Guardar Foto, Vídeo o Ambos */}
      <ExportModal
        visible={exportModalVisible}
        onSavePhoto={() => handleExport('photo')}
        onSaveVideo={() => handleExport('video')}
        onSaveBoth={() => handleExport('both')}
        onDiscard={() => setExportModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  viewport: { flex: 1 },
  menuBtn: {
    position: 'absolute',
    top: 42,
    right: 16,
    zIndex: 15,
    backgroundColor: COLORS.surfaceTransparent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  menuBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 12 },
});
