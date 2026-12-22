import React, { useRef, useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Camera, useCameraDevice, useCameraPermission, useSkiaFrameProcessor } from 'react-native-vision-camera';
import { Skia, PaintStyle, BlendMode } from '@shopify/react-native-skia';
import * as FileSystem from 'expo-file-system';
import { LIGHT_TRAIL_SHADER } from '../shaders/lightTrailShader';
import { COLORS } from '../constants/theme';

const CameraCanvas = forwardRef(({ isActive, isRecording, threshold, exposure }, ref) => {
  const cameraRef = useRef(null);
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();

  const [clearCounter, setClearCounter] = useState(0);
  const baseImageRef = useRef(null);
  const trailSurfaceRef = useRef(null);

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission]);

  useImperativeHandle(ref, () => ({
    startCapture: async () => {
      if (!cameraRef.current) return;
      baseImageRef.current = null;
      trailSurfaceRef.current = null;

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

      // Componemos la Foto Final: Foto Base Inicial + Capa de Trazas Puras (sin el artista)
      if (baseImageRef.current && trailSurfaceRef.current) {
        const width = baseImageRef.current.width();
        const height = baseImageRef.current.height();
        const finalSurface = Skia.Surface.Make(width, height);
        const canvas = finalSurface.getCanvas();

        canvas.drawImage(baseImageRef.current, 0, 0);
        const trailSnapshot = trailSurfaceRef.current.makeImageSnapshot();
        const screenPaint = Skia.Paint();
        screenPaint.setBlendMode(BlendMode.Screen);
        canvas.drawImage(trailSnapshot, 0, 0, screenPaint);

        const composedImage = finalSurface.makeImageSnapshot();
        const base64 = composedImage.encodeToBase64();
        const outputPath = `${FileSystem.cacheDirectory}ivancapi_final_${Date.now()}.png`;
        await FileSystem.writeAsStringAsync(outputPath, base64, {
          encoding: FileSystem.EncodingType.Base64,
        });
        return outputPath;
      }
      return null;
    },
    clearTrails: () => {
      trailSurfaceRef.current = null;
      setClearCounter((prev) => prev + 1);
    },
  }));

  const frameProcessor = useSkiaFrameProcessor((frame) => {
    'worklet';
    // 1. Dibujamos el vídeo en vivo (donde se ve al artista moviéndose)
    frame.render();

    if (!isRecording || !LIGHT_TRAIL_SHADER) return;

    const width = frame.width;
    const height = frame.height;

    // 2. Capturamos el primer fotograma como Foto Base bloqueada
    if (!baseImageRef.current) {
      baseImageRef.current = frame.makeImageSnapshot();
    }

    // 3. Inicializamos el lienzo persistente de trazas
    if (!trailSurfaceRef.current) {
      trailSurfaceRef.current = Skia.Surface.Make(width, height);
      trailSurfaceRef.current.getCanvas().clear(Skia.Color('transparent'));
    }

    const currentSnapshot = frame.makeImageSnapshot();
    const prevTrailSnapshot = trailSurfaceRef.current.makeImageSnapshot();

    // 4. Ejecutamos el Shader GPU que filtra solo la luz intensa (ignorando el cuerpo)
    const builder = Skia.RuntimeShaderBuilder(LIGHT_TRAIL_SHADER);
    builder.setUniform('threshold', [threshold]);
    builder.setUniform('trailPersistence', [1.0]);

    const shaderPaint = Skia.Paint();
    shaderPaint.setStyle(PaintStyle.Fill);
    const shader = LIGHT_TRAIL_SHADER.makeShaderWithChildren(
      [threshold, 1.0],
      [
        currentSnapshot.makeShader(0, 0),
        prevTrailSnapshot.makeShader(0, 0),
        baseImageRef.current.makeShader(0, 0),
      ]
    );
    shaderPaint.setShader(shader);

    // Actualizamos el lienzo de trazas y lo superponemos en el vídeo en directo
    const trailCanvas = trailSurfaceRef.current.getCanvas();
    trailCanvas.drawRect(Skia.XYWHRect(0, 0, width, height), shaderPaint);

    const overlayPaint = Skia.Paint();
    overlayPaint.setBlendMode(BlendMode.Screen);
    frame.getCanvas().drawImage(trailSurfaceRef.current.makeImageSnapshot(), 0, 0, overlayPaint);
  }, [isRecording, threshold, clearCounter]);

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

