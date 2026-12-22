import { Skia } from '@shopify/react-native-skia';

// Shader GLSL que separa las trazas de luz pura del movimiento del artista
export const LIGHT_TRAIL_SHADER = Skia.RuntimeEffect.Make(`
  uniform shader currentFrame;   // Fotograma en vivo de la cámara
  uniform shader accumulatedMap; // Mapa acumulado de trazas anteriores
  uniform shader baseFrame;      // Foto inicial bloqueada al empezar
  uniform float threshold;       // Umbral de brillo (evita que el artista deje rastro)
  uniform float trailPersistence;// Persistencia de la textura del trazo (0.95 - 1.0)

  half4 main(float2 xy) {
    half4 live = currentFrame.eval(xy);
    half4 prevTrail = accumulatedMap.eval(xy);
    half4 base = baseFrame.eval(xy);

    // Calculamos la luminosidad perceptual del píxel actual vs el fondo inicial
    float liveLum = dot(live.rgb, float3(0.299, 0.587, 0.114));
    float baseLum = dot(base.rgb, float3(0.299, 0.587, 0.114));
    float diff = liveLum - baseLum;

    // Solo si la luz nueva supera el umbral configurado, la añadimos al lienzo
    half4 newLight = half4(0.0);
    if (diff > threshold && liveLum > threshold) {
      newLight = live;
    }

    // Mantenemos el trazo anterior y fusionamos la nueva luz conservando color y textura
    half3 finalTrail = max(prevTrail.rgb * trailPersistence, newLight.rgb);
    float alpha = max(prevTrail.a, length(newLight.rgb) > 0.05 ? 1.0 : 0.0);

    return half4(finalTrail, alpha);
  }
`);

