/**
 * Procedural Core glTF 2.0 (.glb) Generator for Assam 3D Landmarks & Architecture
 * Produces 100% extension-free core PBR glTF 2.0 binaries compatible with
 * Google Maps Platform Model3DInteractiveElement and Three.js GLTFLoader.
 */
import fs from 'node:fs';
import path from 'node:path';

class GlbBuilder {
  constructor(name) {
    this.name = name;
    this.materials = [];
    this.materialIndexByName = new Map();
    this.primitives = [];
  }

  addMaterial(name, pbr = {}, extra = {}) {
    if (this.materialIndexByName.has(name)) {
      return this.materialIndexByName.get(name);
    }
    const idx = this.materials.length;
    const mat = {
      name,
      pbrMetallicRoughness: {
        baseColorFactor: pbr.baseColorFactor || [0.8, 0.8, 0.8, 1],
        metallicFactor: pbr.metallicFactor ?? 0.2,
        roughnessFactor: pbr.roughnessFactor ?? 0.6,
      },
      ...(extra.emissiveFactor ? { emissiveFactor: extra.emissiveFactor } : {}),
      ...(extra.doubleSided !== undefined ? { doubleSided: extra.doubleSided } : {}),
    };
    this.materials.push(mat);
    this.materialIndexByName.set(name, idx);
    return idx;
  }

  ensurePrimitive(materialIdx) {
    let prim = this.primitives.find((p) => p.material === materialIdx);
    if (!prim) {
      prim = { material: materialIdx, positions: [], normals: [], indices: [] };
      this.primitives.push(prim);
    }
    return prim;
  }

  pushTriangle(materialIdx, a, b, c) {
    const prim = this.ensurePrimitive(materialIdx);
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;

    const base = prim.positions.length / 3;
    prim.positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    prim.normals.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    prim.indices.push(base, base + 1, base + 2);
  }

  addQuad(materialIdx, p0, p1, p2, p3) {
    this.pushTriangle(materialIdx, p0, p1, p2);
    this.pushTriangle(materialIdx, p0, p2, p3);
  }

  addBox(materialIdx, cx, yBottom, cz, width, height, depth, rotY = 0) {
    const hw = width / 2;
    const hd = depth / 2;
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const pt = (lx, ly, lz) => [
      cx + lx * cos - lz * sin,
      yBottom + ly,
      cz + lx * sin + lz * cos,
    ];

    const b0 = pt(-hw, 0, -hd);
    const b1 = pt(hw, 0, -hd);
    const b2 = pt(hw, 0, hd);
    const b3 = pt(-hw, 0, hd);
    const t0 = pt(-hw, height, -hd);
    const t1 = pt(hw, height, -hd);
    const t2 = pt(hw, height, hd);
    const t3 = pt(-hw, height, hd);

    // Top & bottom
    this.addQuad(materialIdx, t3, t2, t1, t0);
    this.addQuad(materialIdx, b0, b1, b2, b3);
    // 4 sides (CCW outward)
    this.addQuad(materialIdx, b3, b2, t2, t3); // +Z
    this.addQuad(materialIdx, b1, b0, t0, t1); // -Z
    this.addQuad(materialIdx, b2, b1, t1, t2); // +X
    this.addQuad(materialIdx, b0, b3, t3, t0); // -X
  }

  addPrism(materialIdx, sides, yBottom, yTop, rBottomX, rBottomZ, rTopX, rTopZ, cx = 0, cz = 0, rotOffset = 0) {
    const ringBottom = [];
    const ringTop = [];
    for (let i = 0; i < sides; i++) {
      const a = rotOffset + (i / sides) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      ringBottom.push([cx + ca * rBottomX, yBottom, cz + sa * rBottomZ]);
      ringTop.push([cx + ca * rTopX, yTop, cz + sa * rTopZ]);
    }
    const centerBottom = [cx, yBottom, cz];
    const centerTop = [cx, yTop, cz];

    for (let i = 0; i < sides; i++) {
      const next = (i + 1) % sides;
      // Side quad (outward CCW)
      this.addQuad(materialIdx, ringBottom[next], ringBottom[i], ringTop[i], ringTop[next]);
      // Top cap
      if (rTopX > 0.001 || rTopZ > 0.001) {
        this.pushTriangle(materialIdx, centerTop, ringTop[next], ringTop[i]);
      }
      // Bottom cap
      if (rBottomX > 0.001 || rBottomZ > 0.001) {
        this.pushTriangle(materialIdx, centerBottom, ringBottom[i], ringBottom[next]);
      }
    }
  }

  addLatheStack(materialIdx, sides, profile, cx = 0, cz = 0, scaleX = 1, scaleZ = 1) {
    // profile: Array<{ y: number, r: number }>
    for (let s = 0; s < profile.length - 1; s++) {
      const p0 = profile[s];
      const p1 = profile[s + 1];
      this.addPrism(
        materialIdx,
        sides,
        p0.y,
        p1.y,
        p0.r * scaleX,
        p0.r * scaleZ,
        p1.r * scaleX,
        p1.r * scaleZ,
        cx,
        cz
      );
    }
  }

  addBeveledArchRing(materialIdx, sides, yBottom, yTop, rOuter, rInner, cx = 0, cz = 0) {
    for (let i = 0; i < sides; i++) {
      const a0 = (i / sides) * Math.PI * 2;
      const a1 = ((i + 1) / sides) * Math.PI * 2;
      const c0 = Math.cos(a0);
      const s0 = Math.sin(a0);
      const c1 = Math.cos(a1);
      const s1 = Math.sin(a1);

      const bo0 = [cx + c0 * rOuter, yBottom, cz + s0 * rOuter];
      const bo1 = [cx + c1 * rOuter, yBottom, cz + s1 * rOuter];
      const to0 = [cx + c0 * rOuter, yTop, cz + s0 * rOuter];
      const to1 = [cx + c1 * rOuter, yTop, cz + s1 * rOuter];

      const bi0 = [cx + c0 * rInner, yBottom, cz + s0 * rInner];
      const bi1 = [cx + c1 * rInner, yBottom, cz + s1 * rInner];
      const ti0 = [cx + c0 * rInner, yTop, cz + s0 * rInner];
      const ti1 = [cx + c1 * rInner, yTop, cz + s1 * rInner];

      this.addQuad(materialIdx, bo1, bo0, to0, to1);
      this.addQuad(materialIdx, bi0, bi1, ti1, ti0);
      this.addQuad(materialIdx, to1, to0, ti0, ti1);
      this.addQuad(materialIdx, bi1, bi0, bo0, bo1);
    }
  }

  toGlbBuffer() {
    const bufferViews = [];
    const accessors = [];
    const gltfPrimitives = [];
    const binChunks = [];
    let byteOffset = 0;

    const appendChunk = (typedArray, target) => {
      const raw = Buffer.from(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength);
      const pad = (4 - (raw.length % 4)) % 4;
      const padded = pad > 0 ? Buffer.concat([raw, Buffer.alloc(pad)]) : raw;
      const viewIndex = bufferViews.length;
      bufferViews.push({
        buffer: 0,
        byteOffset,
        byteLength: raw.length,
        ...(target ? { target } : {}),
      });
      binChunks.push(padded);
      byteOffset += padded.length;
      return viewIndex;
    };

    for (const prim of this.primitives) {
      if (prim.indices.length === 0) continue;
      const posArr = new Float32Array(prim.positions);
      const normArr = new Float32Array(prim.normals);
      const idxArr = new Uint16Array(prim.indices);

      const min = [Infinity, Infinity, Infinity];
      const max = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < posArr.length; i += 3) {
        for (let k = 0; k < 3; k++) {
          if (posArr[i + k] < min[k]) min[k] = posArr[i + k];
          if (posArr[i + k] > max[k]) max[k] = posArr[i + k];
        }
      }

      const posView = appendChunk(posArr, 34962);
      const normView = appendChunk(normArr, 34962);
      const idxView = appendChunk(idxArr, 34963);

      const posAcc = accessors.length;
      accessors.push({
        bufferView: posView,
        componentType: 5126,
        count: posArr.length / 3,
        type: 'VEC3',
        min,
        max,
      });

      const normAcc = accessors.length;
      accessors.push({
        bufferView: normView,
        componentType: 5126,
        count: normArr.length / 3,
        type: 'VEC3',
      });

      const idxAcc = accessors.length;
      accessors.push({
        bufferView: idxView,
        componentType: 5123,
        count: idxArr.length,
        type: 'SCALAR',
        min: [0],
        max: [posArr.length / 3 - 1],
      });

      gltfPrimitives.push({
        attributes: {
          POSITION: posAcc,
          NORMAL: normAcc,
        },
        indices: idxAcc,
        material: prim.material,
      });
    }

    const binBuffer = Buffer.concat(binChunks);
    const gltf = {
      asset: {
        version: '2.0',
        generator: 'GeoForge-Assam-VisualEngine-GLB',
      },
      scene: 0,
      scenes: [{ nodes: [0] }],
      nodes: [{ name: this.name, mesh: 0 }],
      meshes: [{ name: `${this.name}Mesh`, primitives: gltfPrimitives }],
      materials: this.materials,
      buffers: [{ byteLength: binBuffer.length }],
      bufferViews,
      accessors,
    };

    const jsonRaw = Buffer.from(JSON.stringify(gltf), 'utf8');
    const jsonPad = (4 - (jsonRaw.length % 4)) % 4;
    const jsonChunk = jsonPad > 0 ? Buffer.concat([jsonRaw, Buffer.alloc(jsonPad, 0x20)]) : jsonRaw;

    const totalLength = 12 + 8 + jsonChunk.length + 8 + binBuffer.length;
    const header = Buffer.alloc(12);
    header.writeUInt32LE(0x46546c67, 0); // glTF
    header.writeUInt32LE(2, 4);
    header.writeUInt32LE(totalLength, 8);

    const jsonHeader = Buffer.alloc(8);
    jsonHeader.writeUInt32LE(jsonChunk.length, 0);
    jsonHeader.writeUInt32LE(0x4e4f534a, 4); // JSON

    const binHeader = Buffer.alloc(8);
    binHeader.writeUInt32LE(binBuffer.length, 0);
    binHeader.writeUInt32LE(0x004e4942, 4); // BIN

    return Buffer.concat([header, jsonHeader, jsonChunk, binHeader, binBuffer]);
  }
}

// -----------------------------------------------------------------------------
// 1. Assam Heritage Spire (Multi-tier Ahom-inspired octagonal monument)
// -----------------------------------------------------------------------------
function buildAssamSpire() {
  const b = new GlbBuilder('AssamHeritageSpire');
  const granite = b.addMaterial('GranitePlinth', { baseColorFactor: [0.22, 0.26, 0.30, 1], metallicFactor: 0.08, roughnessFactor: 0.86 });
  const terracotta = b.addMaterial('TerracottaStone', { baseColorFactor: [0.68, 0.31, 0.21, 1], metallicFactor: 0.05, roughnessFactor: 0.72 });
  const sandstone = b.addMaterial('SandstoneGold', { baseColorFactor: [0.85, 0.67, 0.36, 1], metallicFactor: 0.32, roughnessFactor: 0.40 });
  const bronze = b.addMaterial('BrushedBronze', { baseColorFactor: [0.76, 0.56, 0.25, 1], metallicFactor: 0.88, roughnessFactor: 0.24 });
  const beacon = b.addMaterial(
    'CyanBeacon',
    { baseColorFactor: [0.16, 0.85, 0.96, 1], metallicFactor: 0.20, roughnessFactor: 0.15 },
    { emissiveFactor: [0.12, 0.78, 0.94] }
  );

  // Stepped plinth
  b.addPrism(granite, 8, 0.0, 0.9, 4.4, 4.4, 4.1, 4.1, 0, 0, Math.PI / 8);
  b.addPrism(terracotta, 8, 0.9, 1.8, 3.6, 3.6, 3.3, 3.3, 0, 0, Math.PI / 8);
  // Corner buttress pillars
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    b.addBox(terracotta, Math.cos(a) * 2.55, 1.8, Math.sin(a) * 2.55, 0.72, 3.2, 0.72, a);
    b.addBox(bronze, Math.cos(a) * 2.55, 5.0, Math.sin(a) * 2.55, 0.52, 0.45, 0.52, a);
  }
  // Tapering central spire
  b.addLatheStack(sandstone, 8, [
    { y: 1.8, r: 2.5 },
    { y: 5.2, r: 2.0 },
    { y: 8.8, r: 1.35 },
    { y: 11.4, r: 0.85 },
  ]);
  // Bronze collar rings
  b.addBeveledArchRing(bronze, 16, 5.1, 5.45, 2.15, 1.75);
  b.addBeveledArchRing(bronze, 16, 8.65, 8.95, 1.48, 1.15);
  // Crown & luminous finial
  b.addLatheStack(beacon, 12, [
    { y: 11.4, r: 0.95 },
    { y: 12.6, r: 1.15 },
    { y: 13.7, r: 0.35 },
  ]);
  b.addPrism(bronze, 8, 13.7, 14.8, 0.32, 0.32, 0.04, 0.04);

  return b.toGlbBuffer();
}

// -----------------------------------------------------------------------------
// 2. Nilachal Beehive Shikhara (Assamese Temple Architecture)
// -----------------------------------------------------------------------------
function buildKamakhyaShikhara() {
  const b = new GlbBuilder('NilachalShikhara');
  const basalt = b.addMaterial('BasaltPlinth', { baseColorFactor: [0.18, 0.20, 0.23, 1], metallicFactor: 0.10, roughnessFactor: 0.88 });
  const sandstone = b.addMaterial('CarvedSandstone', { baseColorFactor: [0.82, 0.69, 0.48, 1], metallicFactor: 0.06, roughnessFactor: 0.62 });
  const terracotta = b.addMaterial('TerracottaRelief', { baseColorFactor: [0.74, 0.33, 0.22, 1], metallicFactor: 0.08, roughnessFactor: 0.66 });
  const gilded = b.addMaterial('GildedKalasha', { baseColorFactor: [0.95, 0.74, 0.26, 1], metallicFactor: 0.92, roughnessFactor: 0.18 });
  const lantern = b.addMaterial(
    'TempleLanternGlow',
    { baseColorFactor: [1.0, 0.72, 0.25, 1], metallicFactor: 0.10, roughnessFactor: 0.25 },
    { emissiveFactor: [0.95, 0.56, 0.14] }
  );

  // Two-tier Jagati platform
  b.addBox(basalt, 0, 0.0, 0, 8.4, 0.9, 8.4);
  b.addBox(sandstone, 0, 0.9, 0, 6.8, 1.1, 6.8);

  // Garbhagriha walls + corner shrines
  b.addBox(sandstone, 0, 2.0, 0, 5.2, 2.8, 5.2);
  b.addBox(terracotta, 0, 4.6, 0, 5.5, 0.55, 5.5);
  // Entrance Mandapa projection
  b.addBox(sandstone, 0, 2.0, 3.6, 3.2, 2.4, 2.2);
  b.addPrism(terracotta, 4, 4.4, 5.8, 2.4, 1.8, 0.6, 0.6, 0, 3.6, Math.PI / 4);
  // Warm sanctuary lantern glow at portal
  b.addBox(lantern, 0, 2.3, 4.72, 1.1, 1.6, 0.25);

  // Iconic Assamese Nilachal parabolic beehive dome
  b.addLatheStack(terracotta, 16, [
    { y: 5.15, r: 2.75 },
    { y: 6.4, r: 2.65 },
    { y: 7.8, r: 2.35 },
    { y: 9.2, r: 1.85 },
    { y: 10.4, r: 1.15 },
    { y: 11.2, r: 0.62 },
  ]);
  // Vertical sandstone ribs around beehive dome
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    b.addBox(sandstone, Math.cos(a) * 2.25, 5.2, Math.sin(a) * 2.25, 0.42, 4.2, 0.42, -a);
  }
  // Amalaka + Gilded Kalasha pinnacle
  b.addPrism(gilded, 16, 11.2, 11.75, 1.05, 1.05, 0.95, 0.95);
  b.addLatheStack(gilded, 12, [
    { y: 11.75, r: 0.45 },
    { y: 12.4, r: 0.62 },
    { y: 13.0, r: 0.25 },
    { y: 14.2, r: 0.04 },
  ]);

  return b.toGlbBuffer();
}

// -----------------------------------------------------------------------------
// 3. Brahmaputra Steel & Cable Span (Bridge Infrastructure Model)
// -----------------------------------------------------------------------------
function buildBrahmaputraBridge() {
  const b = new GlbBuilder('BrahmaputraBridgeSpan');
  const concrete = b.addMaterial('RiverPierConcrete', { baseColorFactor: [0.58, 0.60, 0.62, 1], metallicFactor: 0.05, roughnessFactor: 0.85 });
  const deck = b.addMaterial('DeckAsphalt', { baseColorFactor: [0.20, 0.23, 0.27, 1], metallicFactor: 0.12, roughnessFactor: 0.78 });
  const steel = b.addMaterial('StructuralSteel', { baseColorFactor: [0.66, 0.74, 0.82, 1], metallicFactor: 0.86, roughnessFactor: 0.28 });
  const cable = b.addMaterial('GalvanizedCable', { baseColorFactor: [0.85, 0.89, 0.94, 1], metallicFactor: 0.92, roughnessFactor: 0.20 });
  const navLight = b.addMaterial(
    'AmberNavBeacon',
    { baseColorFactor: [1.0, 0.75, 0.18, 1], metallicFactor: 0.15, roughnessFactor: 0.20 },
    { emissiveFactor: [0.95, 0.62, 0.08] }
  );

  // Twin river piers
  for (const px of [-4.2, 4.2]) {
    b.addBox(concrete, px, 0.0, 0, 1.8, 3.0, 4.2);
    // Twin pylon legs
    for (const pz of [-1.45, 1.45]) {
      b.addBox(steel, px, 3.0, pz, 0.85, 7.6, 0.85);
    }
    // Cross-beams & crown
    b.addBox(steel, px, 6.2, 0, 0.65, 0.65, 3.6);
    b.addBox(steel, px, 9.8, 0, 0.9, 0.8, 3.8);
    // Navigation beacons atop pylons
    for (const pz of [-1.45, 1.45]) {
      b.addPrism(navLight, 8, 10.6, 11.2, 0.34, 0.34, 0.18, 0.18, px, pz);
    }
  }

  // Main deck & steel truss girders
  b.addBox(deck, 0, 2.8, 0, 16.0, 0.55, 3.4);
  b.addBox(steel, 0, 2.3, 0, 16.0, 0.5, 3.6);
  // Steel edge trusses
  for (const pz of [-1.6, 1.6]) {
    b.addBox(steel, 0, 4.2, pz, 15.6, 0.32, 0.26);
    for (let x = -7.0; x <= 7.0; x += 1.75) {
      b.addBox(steel, x, 3.3, pz, 0.24, 1.05, 0.24);
    }
  }

  // Cable-stay ribs connecting pylon crowns to bridge deck
  const cableOffsets = [1.4, 2.8, 4.2];
  for (const px of [-4.2, 4.2]) {
    for (const dir of [-1, 1]) {
      for (let i = 0; i < cableOffsets.length; i++) {
        const dx = dir * cableOffsets[i];
        const anchorX = px + dx;
        const topY = 9.8 - i * 0.45;
        for (const pz of [-1.4, 1.4]) {
          // Slender angled cable prism approximated by stepped chord segments for core glTF clarity
          const midX = (px + anchorX) / 2;
          const midY = (topY + 3.4) / 2;
          const segDx = anchorX - px;
          const segDy = 3.4 - topY;
          const len = Math.hypot(segDx, segDy);
          const steps = 6;
          for (let s = 0; s < steps; s++) {
            const t = (s + 0.5) / steps;
            const sx = px + segDx * t;
            const sy = topY + segDy * t;
            b.addBox(cable, sx, sy - 0.08, pz, len / steps, 0.16, 0.14);
          }
          void midX;
          void midY;
        }
      }
    }
  }

  return b.toGlbBuffer();
}

// -----------------------------------------------------------------------------
// 4. Ahom Royal Rang Ghar Pavilion (Two-Storied Heritage Pavilion)
// -----------------------------------------------------------------------------
function buildRangGharPavilion() {
  const b = new GlbBuilder('AhomRangGharPavilion');
  const lawn = b.addMaterial('EmeraldLawnPlinth', { baseColorFactor: [0.16, 0.45, 0.28, 1], metallicFactor: 0.04, roughnessFactor: 0.88 });
  const terracotta = b.addMaterial('AhomTerracottaBrick', { baseColorFactor: [0.72, 0.29, 0.20, 1], metallicFactor: 0.06, roughnessFactor: 0.68 });
  const stucco = b.addMaterial('CarvedCreamStucco', { baseColorFactor: [0.91, 0.85, 0.74, 1], metallicFactor: 0.05, roughnessFactor: 0.55 });
  const copper = b.addMaterial('PatinaCopperRoof', { baseColorFactor: [0.22, 0.56, 0.52, 1], metallicFactor: 0.52, roughnessFactor: 0.36 });
  const gold = b.addMaterial('RoyalGoldFinial', { baseColorFactor: [0.93, 0.73, 0.24, 1], metallicFactor: 0.90, roughnessFactor: 0.20 });

  // Landscaped plinth
  b.addBox(lawn, 0, 0.0, 0, 10.6, 0.55, 6.4);
  b.addBox(terracotta, 0, 0.55, 0, 9.2, 0.65, 5.0);

  // Lower arched arcade colonnade
  b.addBox(stucco, 0, 1.2, 0, 8.2, 2.2, 3.8);
  for (let x = -3.4; x <= 3.4; x += 1.7) {
    for (const z of [-1.92, 1.92]) {
      b.addBox(terracotta, x, 1.2, z, 0.55, 2.2, 0.32);
    }
  }
  b.addBox(terracotta, 0, 3.35, 0, 8.8, 0.42, 4.4);

  // Upper royal viewing gallery
  b.addBox(stucco, 0, 3.77, 0, 6.6, 1.9, 3.2);
  b.addBox(terracotta, 0, 5.65, 0, 7.6, 0.45, 4.0);

  // Characteristic Assamese inverted-boat curved roof
  b.addLatheStack(copper, 12, [
    { y: 6.1, r: 2.2 },
    { y: 6.9, r: 1.9 },
    { y: 7.7, r: 1.25 },
    { y: 8.2, r: 0.45 },
  ], 0, 0, 1.85, 0.92);

  // Makara ridge ornament & gold finials
  b.addBox(gold, 0, 8.15, 0, 4.8, 0.35, 0.35);
  for (const fx of [-2.4, 0, 2.4]) {
    b.addPrism(gold, 8, 8.45, 9.5, 0.28, 0.28, 0.04, 0.04, fx, 0);
  }

  return b.toGlbBuffer();
}

// -----------------------------------------------------------------------------
// 5. Brahmaputra River Island Beacon (Umananda / Peacock Island Landmark)
// -----------------------------------------------------------------------------
function buildUmanandaBeacon() {
  const b = new GlbBuilder('UmanandaIslandBeacon');
  const basalt = b.addMaterial('RiverBasalt', { baseColorFactor: [0.21, 0.24, 0.27, 1], metallicFactor: 0.08, roughnessFactor: 0.88 });
  const sandstone = b.addMaterial('SandstoneGhat', { baseColorFactor: [0.80, 0.67, 0.45, 1], metallicFactor: 0.08, roughnessFactor: 0.64 });
  const teak = b.addMaterial('WeatheredTeakWood', { baseColorFactor: [0.46, 0.28, 0.16, 1], metallicFactor: 0.04, roughnessFactor: 0.72 });
  const jadeDome = b.addMaterial('EmeraldCopperDome', { baseColorFactor: [0.14, 0.62, 0.54, 1], metallicFactor: 0.62, roughnessFactor: 0.30 });
  const beacon = b.addMaterial(
    'RiverCyanBeacon',
    { baseColorFactor: [0.20, 0.92, 0.96, 1], metallicFactor: 0.15, roughnessFactor: 0.15 },
    { emissiveFactor: [0.16, 0.85, 0.92] }
  );

  // River outcrop pedestal
  b.addPrism(basalt, 10, 0.0, 1.4, 5.0, 4.6, 4.0, 3.8);
  b.addPrism(sandstone, 10, 1.4, 2.3, 3.6, 3.4, 3.1, 2.9);

  // Octagonal stone sanctuary tower + teak colonnade
  b.addPrism(sandstone, 8, 2.3, 6.2, 2.3, 2.3, 2.05, 2.05, 0, 0, Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    b.addBox(teak, Math.cos(a) * 2.35, 2.3, Math.sin(a) * 2.35, 0.32, 3.9, 0.32, -a);
  }
  b.addBeveledArchRing(sandstone, 12, 6.1, 6.55, 2.55, 1.75);

  // Luminous beacon gallery
  b.addPrism(beacon, 12, 6.55, 7.65, 1.55, 1.55, 1.55, 1.55);

  // Emerald patinated dome & finial
  b.addLatheStack(jadeDome, 16, [
    { y: 7.65, r: 2.15 },
    { y: 8.5, r: 1.95 },
    { y: 9.4, r: 1.4 },
    { y: 10.1, r: 0.65 },
    { y: 10.9, r: 0.08 },
  ]);

  return b.toGlbBuffer();
}

const outDir = path.resolve(process.cwd(), 'public', 'models');
fs.mkdirSync(outDir, { recursive: true });

const assets = [
  ['assam_spire.glb', buildAssamSpire()],
  ['kamakhya_shikhara.glb', buildKamakhyaShikhara()],
  ['brahmaputra_bridge.glb', buildBrahmaputraBridge()],
  ['rang_ghar_pavilion.glb', buildRangGharPavilion()],
  ['umananda_beacon.glb', buildUmanandaBeacon()],
];

for (const [filename, buf] of assets) {
  const target = path.join(outDir, filename);
  fs.writeFileSync(target, buf);
  console.log(`Generated ${filename} (${buf.length} bytes)`);
}
