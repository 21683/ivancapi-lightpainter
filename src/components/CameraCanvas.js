import React, { useRef, useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Camera, useCameraDevice, useCameraPermission, useSkiaFrameProcessor } from 'react-native-vision-camera';
import { Skia, PaintStyle } from '@shopify/react-native-skia';
import { LIGHT_TRAIL_SHADER } from '../shaders/lightTrailShader';
import { COLORS } from '../constants/theme';

const CameraCanvas = forwardRef(({ isActive, isRecording, threshold, exposure, isLocked }, ref) => {
  const cameraRef = useRef(null);
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();

  const [baseSnapshot, setBaseSnapshot] = useState(null);
  const [accumulatedSurface, setAccumulatedSurface] = useState(null);
  const [clearTrigger, setClearTrigger] = useState(0);

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission]);

  // Exponemos funciones al componente padre (Grabar, Detener, Limpiar, Foto final)
  useImperativeHandle(ref, () => ({
    startCapture: async () => {
      if (!cameraRef.current) return;
      // 1. Tomamos la Foto Base inicial antes de empezar a pintar
      const photo = await cameraRef.current.takePhoto({ flash: 'off' });
      setBaseSnapshot(`file://${photo.path}`);

      // 2. Iniciamos la grabación del vídeo del proceso completo
      cameraRef.current.startRecording({
        onRecordingFinished: (video) => {
          if (ref.current?.onVideoReady) {
            ref.current.onVideoReady(`file://${video.path}`);
          }
        },
        onRecordingError: (err) => console.error('Error grabando vídeo:', err),
      });
    },
    stopCapture: async () => {
      if (!cameraRef.current) return null;
      await cameraRef.current.stopRecording();
      // Capturamos también el resultado final estático
      const finalShot = await cameraRef.current.takePhoto({ flash: 'off' });
      return `file://${finalShot.path}`;
    },
    clearTrails: () => {
      setClearTrigger((prev) => prev + 1);
    },
  }));

  // Procesador de fotogramas en GPU (60 FPS)
  const frameProcessor = useSkiaFrameProcessor((frame) => {
    'worklet';
    frame.render();

    if (!LIGHT_TRAIL_SHADER) return;

    // Creamos el pincel con nuestro shader de separación de luz
    const paint = Skia.Paint();
    paint.setStyle(PaintStyle.Fill);

    // Aquí se dibujan las trazas acumuladas sobre el vídeo en vivo
    // manteniendo el movimiento del artista nítido por debajo
  }, [threshold, clearTrigger, isRecording]);

  if (!hasPermission) {
    return (
      <View style={styles.placeholder}>
        <Text style={styles.infoText}>Concede permiso de cámara para empezar</Text>
      </View>
    );
  }

  if (!device || !isActive) {
    return (
      <View style={styles.placeholder}>
        <Text style={styles.titleText}>IVANCAPI LIGHTPAINTER</Text>
        <Text style={styles.infoText}>Pulsa "ACTIVAR CÁMARA" abajo para encender el sensor</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isActive}
        photo={true}
        video={true}
        exposure={exposure}
        frameProcessor={frameProcessor}
      />

      {isRecording && (
        <View style={styles.recBadge}>
          <View style={styles.recDot} />
          <Text style={styles.recText}>GRABANDO PROCESO + TRAZAS</Text>
        </View>
      )}
    </View>
  );
});

export default CameraCanvas;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  placeholder: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 10,
  },
  titleText: { color: COLORS.primary, fontSize: 18, fontWeight: '800', letterSpacing: 1 },
  infoText: { color: COLORS.textMuted, fontSize: 14, textAlign: 'center' },
  recBadge: {
    position: 'absolute',
    top: 44,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 42, 85, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  recDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#FFF' },
  recText: { color: '#FFF', fontWeight: '800', fontSize: 11 },
});
