export const crtVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vView;
  void main() {
    vUv = uv;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vView = normalize(-view.xyz);
    gl_Position = projectionMatrix * view;
  }
`;

/**
 * Кінескоп: опуклість, рядки розгортки, тріади люмінофора, ореол, мерехтіння.
 * Дрібний візерунок згасає, коли стає меншим за піксель, інакше на відстані з'явився б муар.
 */
export const crtFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uPower;
  uniform float uPass;
  uniform float uMotion;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vView;

  const float LINES = 384.0;
  const float TRIADS = 512.0;

  vec2 bulge(vec2 uv) {
    vec2 c = uv - 0.5;
    c *= 1.03 + dot(c, c) * 0.11;
    return c + 0.5;
  }

  vec3 beam(vec2 p, float split) {
    return vec3(texture2D(uMap, p + vec2(split, 0.0)).r, texture2D(uMap, p).g, texture2D(uMap, p - vec2(split, 0.0)).b);
  }

  float inside(vec2 uv) {
    vec2 edge = smoothstep(vec2(0.0), vec2(0.012), uv) * smoothstep(vec2(0.0), vec2(0.012), 1.0 - uv);
    return edge.x * edge.y;
  }

  void main() {
    vec2 uv = bulge(vUv);
    vec2 c = uv - 0.5;

    // Легке розведення променів, сильніше біля країв і під час проходження крізь скло.
    float split = (0.0007 + dot(c, c) * 0.0026) * (1.0 + uPass * 9.0);
    vec3 color = beam(uv, split);
    if (uPass > 0.0) {
      // Радіальне розмиття потрібне лише на час переходу.
      float reach = uPass * uPass * 0.32;
      for (int i = 1; i < 6; i++) color += beam(0.5 + c * (1.0 - reach * float(i) / 5.0), split);
      color /= 6.0;
    }

    // Ореол: кільце з восьми розмитих вибірок замість однієї, інакше видно блоки mip-рівня.
    vec3 halo = vec3(0.0);
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.7854 + 0.39;
      vec2 ring = vec2(cos(a), sin(a) * 1.33);
      halo += textureLod(uMap, uv + ring * 0.011, 3.0).rgb * 0.055 + textureLod(uMap, uv + ring * 0.03, 4.0).rgb * 0.05;
    }
    color = color * 1.45 + halo;

    float lineScale = fwidth(uv.y * LINES);
    float line = 0.5 + 0.5 * cos(uv.y * LINES * 6.28318);
    color *= mix(1.0, 0.62 + 0.55 * line, 1.0 - smoothstep(0.25, 0.7, lineScale));

    float triadScale = fwidth(uv.x * TRIADS);
    float triadVisible = 1.0 - smoothstep(0.12, 0.42, triadScale);
    vec3 phase = abs(fract(uv.x * TRIADS + vec3(0.0, 0.333, 0.667)) - 0.5) * 2.0;
    vec3 triad = smoothstep(0.25, 0.95, phase);
    color *= mix(vec3(1.0), 0.35 + triad * 1.5, triadVisible);

    // Ввімкнений екран ніколи не буває зовсім чорним.
    vec3 floorGlow = vec3(0.0045, 0.0085, 0.0115) * (1.25 - dot(c, c) * 1.7);
    color += floorGlow * mix(vec3(1.0), 0.4 + triad * 1.3, triadVisible);

    float roll = smoothstep(0.0, 0.08, fract(uv.y * 0.5 + uTime * 0.07)) * smoothstep(0.2, 0.08, fract(uv.y * 0.5 + uTime * 0.07));
    float flicker = 1.0 + uMotion * (0.018 * sin(uTime * 47.0) + 0.012 * sin(uTime * 13.7) + roll * 0.05);
    color *= flicker * uPower;

    // Перехід: люмінофор спалахує та розчиняється у темряві завантаження.
    float flash = smoothstep(0.0, 0.55, uPass) * (1.0 - smoothstep(0.55, 1.0, uPass));
    color += vec3(0.10, 0.19, 0.30) * flash * (0.35 + triad) * (1.0 - dot(c, c) * 1.6);
    color *= 1.0 - smoothstep(0.7, 1.0, uPass) * 0.92;

    color *= inside(uv);
    float rim = pow(1.0 - max(dot(normalize(vNormalView), normalize(vView)), 0.0), 3.0);
    color += vec3(0.05, 0.045, 0.038) * rim * (1.0 - uPass);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;
