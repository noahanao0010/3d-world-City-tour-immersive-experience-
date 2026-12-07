/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Assam 3D Model Catalog, Visual Graphic Engine Presets, PBR Material Profiles,
 * Landmark Auto-Classification (San Francisco parity), and glTF 2.0 Material Baker.
 */

import type { Landmark } from '../utils';

export interface AssamModelAssetDef {
  id: string;
  name: string;
  shortName: string;
  role: string;
  src: string;
  defaultScale: number;
  defaultAltitude: number;
  altitudeMode: 'RELATIVE_TO_MESH' | 'RELATIVE_TO_GROUND' | 'CLAMP_TO_GROUND' | 'ABSOLUTE';
  tilt: number;
  roll: number;
  heading: number;
  matchKeywords: RegExp;
  preferredPinColor: string;
}

export const ASSAM_3D_MODEL_CATALOG: AssamModelAssetDef[] = [
  {
    id: 'kamakhya-shikhara',
    name: 'Nilachal Beehive Shikhara',
    shortName: 'Shikhara Temple',
    role: 'Sacred Nilachal Dome & Kalasha',
    src: '/models/kamakhya_shikhara.glb',
    defaultScale: 10,
    defaultAltitude: 12,
    altitudeMode: 'RELATIVE_TO_MESH',
    tilt: 270,
    roll: 0,
    heading: 15,
    matchKeywords: /kamakhya|temple|mandir|shrine|basistha|navagraha|devalaya|nilachal/i,
    preferredPinColor: '#EA580C',
  },
  {
    id: 'brahmaputra-bridge',
    name: 'Brahmaputra Steel & Cable Span',
    shortName: 'Bridge Span',
    role: 'River Crossing Truss & Pylons',
    src: '/models/brahmaputra_bridge.glb',
    defaultScale: 14,
    defaultAltitude: 18,
    altitudeMode: 'RELATIVE_TO_MESH',
    tilt: 270,
    roll: 0,
    heading: 55,
    matchKeywords: /bridge|saraighat|brahmaputra|ghat|ferry|riverfront|crossing/i,
    preferredPinColor: '#0284C7',
  },
  {
    id: 'umananda-beacon',
    name: 'Brahmaputra Island Beacon',
    shortName: 'Island Beacon',
    role: 'River Island Sanctuary & Light',
    src: '/models/umananda_beacon.glb',
    defaultScale: 9,
    defaultAltitude: 14,
    altitudeMode: 'RELATIVE_TO_MESH',
    tilt: 270,
    roll: 0,
    heading: 30,
    matchKeywords: /umananda|island|peacock|lake|dighali|dipor|beel|river/i,
    preferredPinColor: '#0D9488',
  },
  {
    id: 'rang-ghar-pavilion',
    name: 'Ahom Royal Rang Ghar Pavilion',
    shortName: 'Royal Pavilion',
    role: 'Heritage Cultural Arcade',
    src: '/models/rang_ghar_pavilion.glb',
    defaultScale: 11,
    defaultAltitude: 10,
    altitudeMode: 'RELATIVE_TO_MESH',
    tilt: 270,
    roll: 0,
    heading: 0,
    matchKeywords: /kalakshetra|museum|park|garden|zoo|cultural|sankardev|heritage|palace/i,
    preferredPinColor: '#059669',
  },
  {
    id: 'assam-spire',
    name: 'Assam Heritage Spire',
    shortName: 'Heritage Spire',
    role: 'Civic Monument & Beacon Tower',
    src: '/models/assam_spire.glb',
    defaultScale: 12,
    defaultAltitude: 15,
    altitudeMode: 'RELATIVE_TO_MESH',
    tilt: 270,
    roll: 0,
    heading: 0,
    matchKeywords: /guwahati|assam|memorial|tower|planetarium|hill|viewpoint|science|statue/i,
    preferredPinColor: '#E11D48',
  },
];

export interface GraphicMaterialProfile {
  id: string;
  name: string;
  subtitle: string;
  swatchHex: [string, string, string];
  primaryTintRgb: [number, number, number];
  accentTintRgb: [number, number, number];
  emissiveTintRgb: [number, number, number];
  metalnessOffset: number;
  roughnessTarget: number;
  emissiveIntensity: number;
  clearcoat: number;
}

export const GRAPHIC_MATERIAL_PROFILES: GraphicMaterialProfile[] = [
  {
    id: 'assam-heritage-gold',
    name: 'Assam Sandstone & Bronze',
    subtitle: 'Warm Ahom terracotta, carved sandstone & brushed bronze',
    swatchHex: ['#D9A65C', '#B84E35', '#22D3EE'],
    primaryTintRgb: [1.04, 0.98, 0.90],
    accentTintRgb: [1.06, 0.95, 0.80],
    emissiveTintRgb: [0.18, 0.85, 0.96],
    metalnessOffset: 0.05,
    roughnessTarget: 0.42,
    emissiveIntensity: 1.15,
    clearcoat: 0.25,
  },
  {
    id: 'brahmaputra-jade',
    name: 'Brahmaputra Basalt & Jade',
    subtitle: 'River basalt stone, oxidized jade copper & mist highlights',
    swatchHex: ['#259E8A', '#3B4854', '#38BDF8'],
    primaryTintRgb: [0.88, 1.03, 0.98],
    accentTintRgb: [0.74, 1.05, 0.96],
    emissiveTintRgb: [0.20, 0.92, 0.88],
    metalnessOffset: 0.12,
    roughnessTarget: 0.34,
    emissiveIntensity: 1.25,
    clearcoat: 0.45,
  },
  {
    id: 'nilachal-gilded',
    name: 'Nilachal Terracotta & Gilded Gold',
    subtitle: 'Deep crimson temple relief, saffron gold & lantern glow',
    swatchHex: ['#F2BE42', '#BD5438', '#F59E0B'],
    primaryTintRgb: [1.10, 0.92, 0.78],
    accentTintRgb: [1.12, 0.98, 0.65],
    emissiveTintRgb: [1.0, 0.68, 0.18],
    metalnessOffset: 0.18,
    roughnessTarget: 0.28,
    emissiveIntensity: 1.45,
    clearcoat: 0.6,
  },
  {
    id: 'modern-steel-glass',
    name: 'Smart City Alloy & Anodized Steel',
    subtitle: 'Crisp San Francisco-style architectural steel & cool cyan rim',
    swatchHex: ['#94A3B8', '#334155', '#06B6D4'],
    primaryTintRgb: [0.92, 0.98, 1.06],
    accentTintRgb: [0.88, 0.96, 1.08],
    emissiveTintRgb: [0.12, 0.82, 1.0],
    metalnessOffset: 0.28,
    roughnessTarget: 0.24,
    emissiveIntensity: 1.3,
    clearcoat: 0.75,
  },
];

export interface VisualEnginePreset {
  id: string;
  name: string;
  subtitle: string;
  mapMode: 'HYBRID' | 'SATELLITE' | 'ROADMAP';
  mapFilterCss: string;
  studioBgHex: string;
  fogHex: string;
  fogDensity: number;
  keyLightHex: string;
  keyLightIntensity: number;
  hemiSkyHex: string;
  hemiGroundHex: string;
  hemiIntensity: number;
  rimLightHex: string;
  rimLightIntensity: number;
  exposure: number;
  recommendedMaterialProfileId: string;
}

export const VISUAL_ENGINE_PRESETS: VisualEnginePreset[] = [
  {
    id: 'assam-golden-brahmaputra',
    name: 'Assam Golden Brahmaputra',
    subtitle: 'Warm subtropical golden-hour contrast & lush valley saturation',
    mapMode: 'HYBRID',
    mapFilterCss: 'brightness(1.06) contrast(1.08) saturate(1.12)',
    studioBgHex: '#0c1622',
    fogHex: '#12202f',
    fogDensity: 0.018,
    keyLightHex: '#ffdfb0',
    keyLightIntensity: 2.6,
    hemiSkyHex: '#8ecae6',
    hemiGroundHex: '#2d3a2e',
    hemiIntensity: 1.05,
    rimLightHex: '#38bdf8',
    rimLightIntensity: 1.4,
    exposure: 1.12,
    recommendedMaterialProfileId: 'assam-heritage-gold',
  },
  {
    id: 'san-francisco-crisp',
    name: 'San Francisco Crisp Daylight',
    subtitle: 'Reference high-clarity Pacific daylight & balanced architectural neutral',
    mapMode: 'HYBRID',
    mapFilterCss: 'brightness(1.05) contrast(1.05) saturate(1.04)',
    studioBgHex: '#0f1722',
    fogHex: '#162230',
    fogDensity: 0.014,
    keyLightHex: '#fff3e0',
    keyLightIntensity: 2.45,
    hemiSkyHex: '#a5d8ff',
    hemiGroundHex: '#334155',
    hemiIntensity: 1.1,
    rimLightHex: '#67e8f9',
    rimLightIntensity: 1.25,
    exposure: 1.08,
    recommendedMaterialProfileId: 'modern-steel-glass',
  },
  {
    id: 'assam-monsoon-emerald',
    name: 'Monsoon Emerald & Mist',
    subtitle: 'Deep Assam greenery, cool diffused clouds & specular stone sheen',
    mapMode: 'SATELLITE',
    mapFilterCss: 'brightness(1.02) contrast(1.10) saturate(1.18)',
    studioBgHex: '#091817',
    fogHex: '#102624',
    fogDensity: 0.024,
    keyLightHex: '#e0f2fe',
    keyLightIntensity: 2.15,
    hemiSkyHex: '#99f6e4',
    hemiGroundHex: '#1e3a2f',
    hemiIntensity: 1.25,
    rimLightHex: '#2dd4bf',
    rimLightIntensity: 1.5,
    exposure: 1.06,
    recommendedMaterialProfileId: 'brahmaputra-jade',
  },
  {
    id: 'assam-twilight-beacon',
    name: 'Guwahati Twilight & Beacons',
    subtitle: 'Dusk riverfront contrast with boosted lantern & beacon emission',
    mapMode: 'HYBRID',
    mapFilterCss: 'brightness(0.96) contrast(1.14) saturate(1.08)',
    studioBgHex: '#070b14',
    fogHex: '#0c1324',
    fogDensity: 0.022,
    keyLightHex: '#fdba74',
    keyLightIntensity: 1.85,
    hemiSkyHex: '#6366f1',
    hemiGroundHex: '#1e1b4b',
    hemiIntensity: 0.85,
    rimLightHex: '#22d3ee',
    rimLightIntensity: 2.0,
    exposure: 1.18,
    recommendedMaterialProfileId: 'nilachal-gilded',
  },
];

export interface MaterialEngineSettings {
  visualPresetId: string;
  materialProfileId: string;
  metalnessBoost: number;
  roughnessOverride: number;
  emissiveIntensity: number;
  clearcoat: number;
  envIntensity: number;
  renderQuality: 'high' | 'balanced' | 'eco';
  wireframe: boolean;
}

export const DEFAULT_MATERIAL_ENGINE_SETTINGS: MaterialEngineSettings = {
  visualPresetId: 'assam-golden-brahmaputra',
  materialProfileId: 'assam-heritage-gold',
  metalnessBoost: 0.05,
  roughnessOverride: 0.42,
  emissiveIntensity: 1.15,
  clearcoat: 0.25,
  envIntensity: 1.15,
  renderQuality: 'high',
  wireframe: false,
};

export const SAN_FRANCISCO_DEFAULT_ENGINE_SETTINGS: MaterialEngineSettings = {
  visualPresetId: 'san-francisco-crisp',
  materialProfileId: 'modern-steel-glass',
  metalnessBoost: 0.15,
  roughnessOverride: 0.30,
  emissiveIntensity: 1.0,
  clearcoat: 0.55,
  envIntensity: 1.1,
  renderQuality: 'high',
  wireframe: false,
};

export interface AssamFleetInstance {
  modelId: string;
  name: string;
  shortName: string;
  src: string;
  lat: number;
  lng: number;
  altitude: number;
  altitudeMode: 'RELATIVE_TO_MESH' | 'RELATIVE_TO_GROUND' | 'CLAMP_TO_GROUND' | 'ABSOLUTE';
  scale: number;
  heading: number;
  tilt: number;
  roll: number;
  anchorLabel: string;
  landmarkId?: string;
}

export function getVisualPresetById(id: string): VisualEnginePreset {
  return VISUAL_ENGINE_PRESETS.find((p) => p.id === id) || VISUAL_ENGINE_PRESETS[0];
}

export function getMaterialProfileById(id: string): GraphicMaterialProfile {
  return GRAPHIC_MATERIAL_PROFILES.find((p) => p.id === id) || GRAPHIC_MATERIAL_PROFILES[0];
}

/**
 * Classifies a live Google Places API (New) result into San Francisco-grade
 * landmark visual attributes (category, distinct pin color, SVG icon, glyph,
 * oblique camera framing, and marker altitude). Zero coordinates are hardcoded.
 */
export function classifyAssamLandmarkVisuals(
  name: string,
  types: string[] = [],
  idx: number = 0,
  viewportRange?: number,
  viewportTilt?: number
): {
  category: string;
  pinColor: string;
  svgIcon: string;
  glyph: string;
  camRange: number;
  camTilt: number;
  camHeading: number;
  markerAltitude: number;
  altitude: number;
} {
  const lowerName = (name || '').toLowerCase();
  const typesStr = types.join(' ').toLowerCase();

  // 1. Bridge / River Crossing
  if (/bridge|saraighat|crossing/i.test(lowerName)) {
    return {
      category: 'Iconic River Suspension & Truss Bridge',
      pinColor: '#EA580C',
      glyph: '🌉',
      svgIcon: '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18h20M4 18V8l8-5 8 5v10M8 12v6M16 12v6"/></svg>',
      camRange: viewportRange ? Math.min(1450, Math.max(850, viewportRange)) : 1200,
      camTilt: 60,
      camHeading: 215,
      markerAltitude: 18,
      altitude: 25,
    };
  }

  // 2. River Island / Brahmaputra Waterfront / Ghat
  if (/umananda|island|riverfront|ghat|brahmaputra|peacock/i.test(lowerName)) {
    return {
      category: 'Brahmaputra River Island & Heritage Ghat',
      pinColor: '#0D9488',
      glyph: '🏝️',
      svgIcon: '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8Z"/><path d="M12 6v12M6 12h12"/></svg>',
      camRange: viewportRange ? Math.min(1150, Math.max(650, viewportRange)) : 820,
      camTilt: 60,
      camHeading: 135,
      markerAltitude: 16,
      altitude: 22,
    };
  }

  // 3. Sacred Nilachal Temple / Shrine
  if (/kamakhya|temple|mandir|shrine|basistha|navagraha|devalaya|hindu_temple|place_of_worship/i.test(`${lowerName} ${typesStr}`)) {
    return {
      category: 'Sacred Nilachal Heritage Temple',
      pinColor: '#E11D48',
      glyph: '🛕',
      svgIcon: '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16M12 4v16M7 8l5-4 5 4M5 14l7-4 7 4"/></svg>',
      camRange: viewportRange ? Math.min(980, Math.max(580, viewportRange)) : 760,
      camTilt: 62,
      camHeading: 260,
      markerAltitude: 16,
      altitude: 35,
    };
  }

  // 4. Museum / Cultural Heritage Complex
  if (/kalakshetra|museum|cultural|planetarium|memorial|art/i.test(`${lowerName} ${typesStr}`)) {
    return {
      category: 'Assamese Cultural & Heritage Complex',
      pinColor: '#0284C7',
      glyph: '🏛️',
      svgIcon: '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 11v10M15 11v10"/></svg>',
      camRange: viewportRange ? Math.min(950, Math.max(540, viewportRange)) : 680,
      camTilt: 63,
      camHeading: 300,
      markerAltitude: 14,
      altitude: 25,
    };
  }

  // 5. Wildlife Sanctuary / Botanical Park / Hilltop
  if (/park|zoo|sanctuary|garden|beel|hill|forest|lake/i.test(`${lowerName} ${typesStr}`)) {
    return {
      category: 'Subtropical Park & Scenic Sanctuary',
      pinColor: '#059669',
      glyph: '🌳',
      svgIcon: '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-6M8 10a4 4 0 0 1 8 0 3.5 3.5 0 0 1 2.5 5.5 3 3 0 0 1-2.5 3.5H8a3 3 0 0 1-2.5-3.5A3.5 3.5 0 0 1 8 10z"/></svg>',
      camRange: viewportRange ? Math.min(1300, Math.max(750, viewportRange)) : 1050,
      camTilt: 58,
      camHeading: 330,
      markerAltitude: 14,
      altitude: 40,
    };
  }

  // 6. Default Landmark / Civic Monument
  const fallbackColors = ['#D97706', '#10B981', '#0284C7', '#E11D48', '#0D9488'];
  return {
    category: 'Assam Landmark & Historic Site',
    pinColor: fallbackColors[idx % fallbackColors.length],
    glyph: '📍',
    svgIcon: '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22h12M9 22V6l3-4 3 4v16M9 12h6M10 7h4"/></svg>',
    camRange: viewportRange ? Math.min(1200, Math.max(580, viewportRange)) : 780,
    camTilt: viewportTilt ?? 61,
    camHeading: (215 + idx * 45) % 360,
    markerAltitude: 14,
    altitude: 25,
  };
}

/**
 * Automatically assigns all 5 Assam 3D architectural models across the live
 * Google Places API landmarks for Guwahati/Assam, so every landmark typology
 * (temple, bridge, island, pavilion, spire) renders a matched 3D glTF model.
 */
export function buildAssamFleetAssignments(
  landmarks: Landmark[],
  fallbackCenter: { lat: number; lng: number },
  globalScaleMultiplier: number = 1.0,
  altitudeOffset: number = 0
): AssamFleetInstance[] {
  const validCenter =
    fallbackCenter && fallbackCenter.lat !== 0 && fallbackCenter.lng !== 0
      ? fallbackCenter
      : landmarks[0]
        ? { lat: landmarks[0].lat, lng: landmarks[0].lng }
        : { lat: 0, lng: 0 };

  if (validCenter.lat === 0 && validCenter.lng === 0) {
    return [];
  }

  const usedLandmarkIds = new Set<string>();
  const instances: AssamFleetInstance[] = [];

  ASSAM_3D_MODEL_CATALOG.forEach((asset, idx) => {
    // 1. Try matching an unassigned landmark by architectural keyword
    let matched = landmarks.find(
      (lm) =>
        !usedLandmarkIds.has(lm.id) &&
        asset.matchKeywords.test(`${lm.name} ${lm.category} ${lm.description}`)
    );

    // 2. Otherwise pick the next unassigned landmark in the city
    if (!matched) {
      matched = landmarks.find((lm) => !usedLandmarkIds.has(lm.id));
    }

    if (matched) {
      usedLandmarkIds.add(matched.id);
      instances.push({
        modelId: asset.id,
        name: asset.name,
        shortName: asset.shortName,
        src: asset.src,
        lat: Number(matched.lat),
        lng: Number(matched.lng),
        altitude: Math.max(0, asset.defaultAltitude + altitudeOffset),
        altitudeMode: asset.altitudeMode,
        scale: Number((asset.defaultScale * globalScaleMultiplier).toFixed(2)),
        heading: asset.heading,
        tilt: asset.tilt,
        roll: asset.roll,
        anchorLabel: `${matched.name} (Guwahati, Assam)`,
        landmarkId: matched.id,
      });
    } else {
      // 3. If fewer than 5 landmarks exist, place around the resolved city center
      const angle = (idx / ASSAM_3D_MODEL_CATALOG.length) * Math.PI * 2;
      const offsetLat = Math.sin(angle) * 0.008;
      const offsetLng = Math.cos(angle) * 0.009;
      instances.push({
        modelId: asset.id,
        name: asset.name,
        shortName: asset.shortName,
        src: asset.src,
        lat: validCenter.lat + offsetLat,
        lng: validCenter.lng + offsetLng,
        altitude: Math.max(0, asset.defaultAltitude + altitudeOffset),
        altitudeMode: asset.altitudeMode,
        scale: Number((asset.defaultScale * globalScaleMultiplier).toFixed(2)),
        heading: asset.heading,
        tilt: asset.tilt,
        roll: asset.roll,
        anchorLabel: `Guwahati Valley Anchor #${idx + 1}`,
      });
    }
  });

  return instances;
}

// Cache of configured GLB Blob URLs keyed by `${src}|${materialSettingsSignature}`
const configuredGlbCache = new globalThis.Map<string, string>();
const rawGlbBufferCache = new globalThis.Map<string, ArrayBuffer>();

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

/**
 * Loads a static core glTF 2.0 (.glb) binary, applies the selected Graphic Material
 * Profile & PBR sliders directly to its JSON material chunk, and outputs a valid
 * extension-free binary Blob URL for Google Maps Model3DInteractiveElement.
 */
export async function buildConfiguredGlbBlobUrl(
  srcUrl: string,
  settings: MaterialEngineSettings
): Promise<string> {
  if (!srcUrl || !srcUrl.startsWith('/models/')) {
    return srcUrl;
  }

  const profile = getMaterialProfileById(settings.materialProfileId);
  const sig = `${srcUrl}|${profile.id}|${settings.metalnessBoost.toFixed(2)}|${settings.roughnessOverride.toFixed(2)}|${settings.emissiveIntensity.toFixed(2)}`;
  const cached = configuredGlbCache.get(sig);
  if (cached) return cached;

  try {
    let rawBuffer = rawGlbBufferCache.get(srcUrl);
    if (!rawBuffer) {
      const resp = await fetch(srcUrl);
      if (!resp.ok) return srcUrl;
      rawBuffer = await resp.arrayBuffer();
      rawGlbBufferCache.set(srcUrl, rawBuffer);
    }

    const view = new DataView(rawBuffer);
    if (rawBuffer.byteLength < 20 || view.getUint32(0, true) !== 0x46546c67) {
      return srcUrl;
    }

    const jsonLen = view.getUint32(12, true);
    const jsonType = view.getUint32(16, true);
    if (jsonType !== 0x4e4f534a || 20 + jsonLen > rawBuffer.byteLength) {
      return srcUrl;
    }

    const jsonBytes = new Uint8Array(rawBuffer, 20, jsonLen);
    const gltf = JSON.parse(new TextDecoder().decode(jsonBytes));
    const binStart = 20 + jsonLen;
    const binChunk = rawBuffer.slice(binStart);

    if (Array.isArray(gltf.materials)) {
      gltf.materials = gltf.materials.map((mat: any, matIdx: number) => {
        const cloned = { ...mat };
        const pbr = { ...(mat.pbrMetallicRoughness || {}) };
        const base = Array.isArray(pbr.baseColorFactor) ? [...pbr.baseColorFactor] : [0.8, 0.8, 0.8, 1];
        const isEmissive = Array.isArray(mat.emissiveFactor) || /beacon|glow|lantern/i.test(mat.name || '');

        if (isEmissive) {
          const boost = Math.max(0.3, Math.min(1.6, settings.emissiveIntensity * 0.85));
          cloned.emissiveFactor = [
            clamp01(profile.emissiveTintRgb[0] * boost),
            clamp01(profile.emissiveTintRgb[1] * boost),
            clamp01(profile.emissiveTintRgb[2] * boost),
          ];
          pbr.baseColorFactor = [
            clamp01(profile.emissiveTintRgb[0]),
            clamp01(profile.emissiveTintRgb[1]),
            clamp01(profile.emissiveTintRgb[2]),
            base[3] ?? 1,
          ];
        } else {
          const tint = matIdx % 2 === 0 ? profile.primaryTintRgb : profile.accentTintRgb;
          pbr.baseColorFactor = [
            clamp01(base[0] * tint[0]),
            clamp01(base[1] * tint[1]),
            clamp01(base[2] * tint[2]),
            base[3] ?? 1,
          ];
          const baseMetal = typeof pbr.metallicFactor === 'number' ? pbr.metallicFactor : 0.2;
          const baseRough = typeof pbr.roughnessFactor === 'number' ? pbr.roughnessFactor : 0.55;
          pbr.metallicFactor = clamp01(baseMetal + settings.metalnessBoost);
          // Blend base roughness with user's graphic roughness slider so material separation stays intact
          pbr.roughnessFactor = clamp01(baseRough * 0.45 + settings.roughnessOverride * 0.55);
        }
        cloned.pbrMetallicRoughness = pbr;
        return cloned;
      });
    }

    const updatedJsonStr = JSON.stringify(gltf);
    const rawJsonOut = new TextEncoder().encode(updatedJsonStr);
    const padLen = (4 - (rawJsonOut.length % 4)) % 4;
    const paddedJsonOut = new Uint8Array(rawJsonOut.length + padLen);
    paddedJsonOut.set(rawJsonOut);
    for (let i = rawJsonOut.length; i < paddedJsonOut.length; i++) {
      paddedJsonOut[i] = 0x20;
    }

    const totalLen = 12 + 8 + paddedJsonOut.length + binChunk.byteLength;
    const outBuf = new Uint8Array(totalLen);
    const outView = new DataView(outBuf.buffer);
    outView.setUint32(0, 0x46546c67, true);
    outView.setUint32(4, 2, true);
    outView.setUint32(8, totalLen, true);
    outView.setUint32(12, paddedJsonOut.length, true);
    outView.setUint32(16, 0x4e4f534a, true);
    outBuf.set(paddedJsonOut, 20);
    outBuf.set(new Uint8Array(binChunk), 20 + paddedJsonOut.length);

    const blob = new Blob([outBuf], { type: 'model/gltf-binary' });
    const blobUrl = URL.createObjectURL(blob);
    configuredGlbCache.set(sig, blobUrl);
    return blobUrl;
  } catch (err) {
    console.warn('Material GLB bake fallback to static asset:', err);
    return srcUrl;
  }
}
