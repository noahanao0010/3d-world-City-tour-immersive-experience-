/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Interactive Three.js WebGL2 PBR Material & Asset Preview Engine for Assam 3D Models.
 * Follows Three.js architecture directives: software-WebGL detection, RoomEnvironment PMREM,
 * 3-point warm/cool studio lighting, ACES Filmic tone mapping, smooth exponential damping,
 * coalesced requestRender() + afterDraw pacing, and zero backdrop-filter over WebGL.
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  getMaterialProfileById,
  getVisualPresetById,
  type MaterialEngineSettings,
} from '../engine/assamVisualEngine';

interface AssamVisualStudioPreviewProps {
  modelSrc: string;
  modelName: string;
  materialSettings: MaterialEngineSettings;
  autoSpin: boolean;
  isDark: boolean;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const AssamVisualStudioPreview: React.FC<AssamVisualStudioPreviewProps> = ({
  modelSrc,
  modelName,
  materialSettings,
  autoSpin,
  isDark,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [contextLost, setContextLost] = useState(false);
  const [isLoadingAsset, setIsLoadingAsset] = useState(true);
  const [assetLoadError, setAssetLoadError] = useState<string | null>(null);

  const settingsRef = useRef<MaterialEngineSettings>(materialSettings);
  settingsRef.current = materialSettings;

  const autoSpinRef = useRef<boolean>(autoSpin);
  autoSpinRef.current = autoSpin;

  const sceneApiRef = useRef<{
    applyVisualPreset: (s: MaterialEngineSettings) => void;
    applyMaterials: (s: MaterialEngineSettings) => void;
    loadModel: (src: string) => void;
    requestRender: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let disposed = false;
    let frameId = 0;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setAssetLoadError('WebGL2 preview unavailable in this browser context.');
      setIsLoadingAsset(false);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initWidth = Math.max(container.clientWidth, 280);
    const initHeight = Math.max(container.clientHeight, 200);
    renderer.setSize(initWidth, initHeight, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const initialPreset = getVisualPresetById(settingsRef.current.visualPresetId);
    scene.background = new THREE.Color(initialPreset.studioBgHex);
    scene.fog = new THREE.FogExp2(initialPreset.fogHex, initialPreset.fogDensity);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, initWidth / initHeight, 0.1, 200);
    camera.position.set(14, 10.5, 16);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 4.2, 0);
    controls.minDistance = 6;
    controls.maxDistance = 38;
    controls.maxPolarAngle = Math.PI * 0.49;

    // 3-Point Warm / Cool Studio Rig
    const keyLight = new THREE.DirectionalLight(initialPreset.keyLightHex, initialPreset.keyLightIntensity);
    keyLight.position.set(14, 22, 12);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(
      initialPreset.hemiSkyHex,
      initialPreset.hemiGroundHex,
      initialPreset.hemiIntensity
    );
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(initialPreset.rimLightHex, initialPreset.rimLightIntensity);
    rimLight.position.set(-14, 10, -14);
    scene.add(rimLight);

    // Procedural Ground Pedestal & Contact Shadow (zero 404 external textures)
    const groundGroup = new THREE.Group();
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
      grad.addColorStop(0, 'rgba(0,0,0,0.58)');
      grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    shadowTex.colorSpace = THREE.SRGBColorSpace;
    const contactPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      })
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = 0.02;
    groundGroup.add(contactPlane);

    const plinthMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(8.2, 8.6, 0.35, 48),
      new THREE.MeshStandardMaterial({
        color: '#1e293b',
        roughness: 0.75,
        metalness: 0.25,
      })
    );
    plinthMesh.position.y = -0.18;
    plinthMesh.receiveShadow = !isSoftwareGl;
    groundGroup.add(plinthMesh);

    const gridHelper = new THREE.GridHelper(24, 24, '#22d3ee', '#1e293b');
    gridHelper.position.y = -0.34;
    const gridMats = Array.isArray(gridHelper.material) ? gridHelper.material : [gridHelper.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.25;
      m.polygonOffset = true;
      m.polygonOffsetFactor = -1;
      m.polygonOffsetUnits = -1;
    });
    groundGroup.add(gridHelper);
    scene.add(groundGroup);

    const modelPivot = new THREE.Group();
    scene.add(modelPivot);

    const gltfLoader = new GLTFLoader();
    const originalMaterialProps = new globalThis.WeakMap<
      THREE.Material,
      {
        color: THREE.Color;
        emissive: THREE.Color;
        metalness: number;
        roughness: number;
        isEmissivePart: boolean;
      }
    >();

    let currentRoot: THREE.Object3D | null = null;
    let targetPivotScale = 1.0;
    let currentPivotScale = 0.85;
    let lastTimestamp = performance.now();

    function afterDraw(cb: () => void) {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (!sync) {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 8);
          } else {
            gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 8);
      } catch {
        frameId = window.setTimeout(cb, 80);
      }
    }

    let renderBusy = false;
    let renderDirty = false;

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const delta = Math.min(0.1, Math.max(0.001, (now - lastTimestamp) / 1000));
        lastTimestamp = now;

        let needsMoreFrames = false;
        if (Math.abs(currentPivotScale - targetPivotScale) > 0.002) {
          currentPivotScale = THREE.MathUtils.damp(currentPivotScale, targetPivotScale, 10, delta);
          modelPivot.scale.setScalar(currentPivotScale);
          needsMoreFrames = true;
        }

        if (autoSpinRef.current) {
          modelPivot.rotation.y = (modelPivot.rotation.y + delta * 0.55) % (Math.PI * 2);
          needsMoreFrames = true;
        }

        if (controls.update()) {
          needsMoreFrames = true;
        }

        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || needsMoreFrames || autoSpinRef.current)) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    const applyVisualPreset = (s: MaterialEngineSettings) => {
      const preset = getVisualPresetById(s.visualPresetId);
      scene.background = new THREE.Color(preset.studioBgHex);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.set(preset.fogHex);
        scene.fog.density = preset.fogDensity;
      }
      keyLight.color.set(preset.keyLightHex);
      keyLight.intensity = preset.keyLightIntensity;
      hemiLight.color.set(preset.hemiSkyHex);
      hemiLight.groundColor.set(preset.hemiGroundHex);
      hemiLight.intensity = preset.hemiIntensity;
      rimLight.color.set(preset.rimLightHex);
      rimLight.intensity = preset.rimLightIntensity;
      renderer.toneMappingExposure = preset.exposure;
      if (!isSoftwareGl) {
        renderer.setPixelRatio(
          s.renderQuality === 'high'
            ? Math.min(window.devicePixelRatio || 1, 2)
            : s.renderQuality === 'balanced'
              ? 1.25
              : 0.9
        );
      }
      requestRender();
    };

    const applyMaterials = (s: MaterialEngineSettings) => {
      if (!currentRoot) return;
      const profile = getMaterialProfileById(s.materialProfileId);
      let meshIndex = 0;

      currentRoot.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((mat) => {
          if (!(mat instanceof THREE.MeshStandardMaterial)) return;
          let orig = originalMaterialProps.get(mat);
          if (!orig) {
            const isEmissivePart =
              mat.emissive.r > 0.05 ||
              mat.emissive.g > 0.05 ||
              mat.emissive.b > 0.05 ||
              /beacon|glow|lantern/i.test(mat.name || '');
            orig = {
              color: mat.color.clone(),
              emissive: mat.emissive.clone(),
              metalness: mat.metalness,
              roughness: mat.roughness,
              isEmissivePart,
            };
            originalMaterialProps.set(mat, orig);
          }

          if (orig.isEmissivePart) {
            mat.color.setRGB(
              profile.emissiveTintRgb[0],
              profile.emissiveTintRgb[1],
              profile.emissiveTintRgb[2]
            );
            mat.emissive.setRGB(
              profile.emissiveTintRgb[0],
              profile.emissiveTintRgb[1],
              profile.emissiveTintRgb[2]
            );
            mat.emissiveIntensity = s.emissiveIntensity;
            mat.metalness = 0.2;
            mat.roughness = 0.18;
          } else {
            const tint = meshIndex % 2 === 0 ? profile.primaryTintRgb : profile.accentTintRgb;
            mat.color.setRGB(
              Math.min(1, orig.color.r * tint[0]),
              Math.min(1, orig.color.g * tint[1]),
              Math.min(1, orig.color.b * tint[2])
            );
            mat.metalness = Math.max(0, Math.min(1, orig.metalness + s.metalnessBoost));
            mat.roughness = Math.max(0.08, Math.min(0.95, orig.roughness * 0.45 + s.roughnessOverride * 0.55));
            if (mat instanceof THREE.MeshPhysicalMaterial) {
              mat.clearcoat = s.clearcoat;
              mat.clearcoatRoughness = 0.14;
            }
          }
          mat.envMapIntensity = s.envIntensity;
          mat.wireframe = s.wireframe;
          mat.needsUpdate = true;
          meshIndex += 1;
        });
      });

      requestRender();
    };

    const disposeObjectTree = (root: THREE.Object3D) => {
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m?.dispose());
        }
      });
    };

    const loadModel = (src: string) => {
      setIsLoadingAsset(true);
      setAssetLoadError(null);

      gltfLoader.load(
        src,
        (gltf) => {
          if (disposed) return;
          if (currentRoot) {
            modelPivot.remove(currentRoot);
            disposeObjectTree(currentRoot);
            currentRoot = null;
          }

          const root = gltf.scene;
          const box = new THREE.Box3().setFromObject(root);
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z, 0.001);
          const normScale = 9.5 / maxDim;

          root.position.set(-center.x * normScale, -box.min.y * normScale, -center.z * normScale);
          root.scale.setScalar(normScale);

          // Upgrade standard GLTF materials to MeshPhysicalMaterial so clearcoat & reflections shine
          root.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.castShadow = !isSoftwareGl;
              child.receiveShadow = !isSoftwareGl;
              const oldMat = child.material;
              if (oldMat instanceof THREE.MeshStandardMaterial && !(oldMat instanceof THREE.MeshPhysicalMaterial)) {
                const phys = new THREE.MeshPhysicalMaterial({
                  name: oldMat.name,
                  color: oldMat.color.clone(),
                  metalness: oldMat.metalness,
                  roughness: oldMat.roughness,
                  emissive: oldMat.emissive.clone(),
                  emissiveIntensity: oldMat.emissiveIntensity,
                  clearcoat: settingsRef.current.clearcoat,
                  clearcoatRoughness: 0.14,
                  envMapIntensity: settingsRef.current.envIntensity,
                });
                oldMat.dispose();
                child.material = phys;
              }
            }
          });

          currentRoot = root;
          currentPivotScale = 0.86;
          targetPivotScale = 1.0;
          modelPivot.scale.setScalar(currentPivotScale);
          modelPivot.add(root);

          applyVisualPreset(settingsRef.current);
          applyMaterials(settingsRef.current);

          if (!isSoftwareGl) {
            try {
              renderer.compile(scene, camera);
            } catch {}
          }
          setIsLoadingAsset(false);
          requestRender();
        },
        undefined,
        (err) => {
          if (disposed) return;
          console.warn('Three.js GLB preview load warning:', err);
          setIsLoadingAsset(false);
          setAssetLoadError('Preview unavailable for this custom URL (check CORS or path).');
        }
      );
    };

    sceneApiRef.current = {
      applyVisualPreset,
      applyMaterials,
      loadModel,
      requestRender,
    };

    const handleControlsChange = () => requestRender();
    controls.addEventListener('change', handleControlsChange);

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      for (const entry of entries) {
        const w = Math.max(200, Math.floor(entry.contentRect.width));
        const h = Math.max(160, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    loadModel(modelSrc);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', handleControlsChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      if (currentRoot) disposeObjectTree(currentRoot);
      disposeObjectTree(groundGroup);
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      sceneApiRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneApiRef.current?.loadModel(modelSrc);
  }, [modelSrc]);

  useEffect(() => {
    sceneApiRef.current?.applyVisualPreset(materialSettings);
    sceneApiRef.current?.applyMaterials(materialSettings);
  }, [materialSettings]);

  useEffect(() => {
    if (autoSpin) {
      sceneApiRef.current?.requestRender();
    }
  }, [autoSpin]);

  return (
    <div
      className={`relative w-full h-[185px] sm:h-[210px] rounded-xl overflow-hidden border ${
        isDark ? 'border-white/15 bg-[#0c1622]' : 'border-slate-300 bg-[#0f1722]'
      }`}
    >
      {/* Isolated WebGL canvas mount — zero backdrop-filter overlays over active WebGL */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Crisp solid HUD chip — no backdrop-blur */}
      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
        <div className="px-2.5 py-1 rounded-lg bg-[#0f172a]/90 border border-white/15 text-[11px] font-semibold text-slate-100 truncate">
          {modelName}
        </div>
        <div className="px-2 py-1 rounded-lg bg-[#0f172a]/90 border border-white/15 text-[10px] font-mono tabular-nums text-cyan-300 shrink-0">
          PBR WebGL2
        </div>
      </div>

      <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[10px] text-slate-300 pointer-events-none">
        <span className="px-2 py-0.5 rounded bg-[#0f172a]/85 border border-white/10">
          Drag to orbit · Scroll to zoom
        </span>
        {isLoadingAsset && (
          <span className="px-2 py-0.5 rounded bg-cyan-950/90 border border-cyan-500/30 text-cyan-200">
            Loading GLB mesh…
          </span>
        )}
      </div>

      {(contextLost || assetLoadError) && (
        <div className="absolute inset-0 flex items-center justify-center p-4 bg-[#0f172a]/95 text-center">
          <p className="text-xs text-slate-200 max-w-xs">
            {contextLost ? '3D GPU context paused. Restoring preview…' : assetLoadError}
          </p>
        </div>
      )}
    </div>
  );
};
