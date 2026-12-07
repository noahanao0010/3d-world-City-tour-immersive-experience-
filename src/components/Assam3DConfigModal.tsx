/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Box,
  X,
  Compass,
  SlidersHorizontal,
  Mountain,
  Play,
  Pause,
  RotateCcw,
  Navigation,
  Layers,
  Eye,
  EyeOff,
  Sparkles,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Palette,
  Wand2,
} from 'lucide-react';
import {
  ASSAM_3D_MODEL_CATALOG,
  GRAPHIC_MATERIAL_PROFILES,
  VISUAL_ENGINE_PRESETS,
  type AssamFleetInstance,
  type MaterialEngineSettings,
} from '../engine/assamVisualEngine';
import { AssamVisualStudioPreview } from './AssamVisualStudioPreview';

export interface Model3DConfig {
  enabled: boolean;
  src: string;
  lat: number;
  lng: number;
  altitude: number;
  altitudeMode: 'RELATIVE_TO_MESH' | 'RELATIVE_TO_GROUND' | 'CLAMP_TO_GROUND' | 'ABSOLUTE';
  scale: number;
  heading: number;
  tilt: number;
  roll: number;
  autoSpin: boolean;
  anchorLabel: string;
}

export const DEFAULT_ASSAM_MODEL_SRC = '/models/assam_spire.glb';

interface Assam3DConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  selectedCityId: string;
  selectedCityName: string;
  activeLandmarkName: string | null;
  modelConfig: Model3DConfig;
  modelStatus?: 'idle' | 'loading' | 'ready' | 'error';
  modelError?: string | null;
  onUpdateModelConfig: (updater: (prev: Model3DConfig) => Model3DConfig) => void;
  onPlaceModelAtActiveLocation: () => void;
  onPlaceModelInGuwahati: () => void;
  onFlyToModel: () => void;
  onResetModelDefaults: () => void;
  // Multi-model Assam fleet & Auto-configure props
  assamFleetEnabled: boolean;
  onToggleAssamFleet: () => void;
  assamFleetInstances: AssamFleetInstance[];
  onFlyToFleetInstance: (inst: AssamFleetInstance) => void;
  autoConfigureAssam: boolean;
  onToggleAutoConfigureAssam: () => void;
  onAutoConfigureAllAssam: () => void;
  // Visual Graphic Engine & PBR Materials props
  materialSettings: MaterialEngineSettings;
  onUpdateMaterialSettings: (updater: (prev: MaterialEngineSettings) => MaterialEngineSettings) => void;
  onSelectVisualPreset: (presetId: string) => void;
  onSelectMaterialProfile: (profileId: string) => void;
  onResetMaterialSettings: () => void;
  // Assam Regional Bounds & Camera Scene props
  assamBoundaryEnabled: boolean;
  isLoadingAssamRegion: boolean;
  assamRegionResolved: boolean;
  onToggleAssamBoundary: () => void;
  onFrameAssamRegion: () => void;
  mapMode: 'HYBRID' | 'SATELLITE' | 'ROADMAP';
  onChangeMapMode: (mode: 'HYBRID' | 'SATELLITE' | 'ROADMAP') => void;
  labelsDisabled: boolean;
  onToggleLabelsDisabled: () => void;
  altitudeMode: 'RELATIVE_TO_MESH' | 'CLAMP_TO_GROUND' | 'ABSOLUTE';
  onChangeAltitudeMode: (mode: 'RELATIVE_TO_MESH' | 'CLAMP_TO_GROUND' | 'ABSOLUTE') => void;
  customAltitudeOffset: number | null;
  onChangeAltitudeOffset: (val: number | null) => void;
  customRangeMultiplier: number;
  onChangeRangeMultiplier: (val: number) => void;
  customTiltOverride: number | null;
  onChangeTiltOverride: (val: number | null) => void;
  onResetSceneSettings: () => void;
}

export const Assam3DConfigModal: React.FC<Assam3DConfigModalProps> = ({
  isOpen,
  onClose,
  isDark,
  selectedCityId,
  selectedCityName,
  activeLandmarkName,
  modelConfig,
  modelStatus = 'idle',
  modelError = null,
  onUpdateModelConfig,
  onPlaceModelAtActiveLocation,
  onPlaceModelInGuwahati,
  onFlyToModel,
  onResetModelDefaults,
  assamFleetEnabled,
  onToggleAssamFleet,
  assamFleetInstances,
  onFlyToFleetInstance,
  autoConfigureAssam,
  onToggleAutoConfigureAssam,
  onAutoConfigureAllAssam,
  materialSettings,
  onUpdateMaterialSettings,
  onSelectVisualPreset,
  onSelectMaterialProfile,
  onResetMaterialSettings,
  assamBoundaryEnabled,
  isLoadingAssamRegion,
  assamRegionResolved,
  onToggleAssamBoundary,
  onFrameAssamRegion,
  mapMode,
  onChangeMapMode,
  labelsDisabled,
  onToggleLabelsDisabled,
  altitudeMode,
  onChangeAltitudeMode,
  customAltitudeOffset,
  onChangeAltitudeOffset,
  customRangeMultiplier,
  onChangeRangeMultiplier,
  customTiltOverride,
  onChangeTiltOverride,
  onResetSceneSettings,
}) => {
  const [activeTab, setActiveTab] = useState<'model' | 'materials' | 'scene'>('model');
  const [customUrlInput, setCustomUrlInput] = useState<string>(modelConfig.src);
  const [urlValidationError, setUrlValidationError] = useState<string | null>(null);
  const [previewSpin, setPreviewSpin] = useState<boolean>(true);

  useEffect(() => {
    setCustomUrlInput(modelConfig.src);
    setUrlValidationError(null);
  }, [modelConfig.src]);

  const accentText = isDark ? 'text-cyan-400' : 'text-cyan-700';
  const emeraldText = isDark ? 'text-emerald-400' : 'text-emerald-700';

  const activeAssetDef =
    ASSAM_3D_MODEL_CATALOG.find((m) => m.src === modelConfig.src) || ASSAM_3D_MODEL_CATALOG[4];

  const handleApplyCustomUrl = () => {
    const trimmed = customUrlInput.trim();
    if (!trimmed) {
      setUrlValidationError('Please enter a .glb or .gltf URL.');
      return;
    }
    const isValidPath = trimmed.startsWith('/') || /^https?:\/\/.+/i.test(trimmed);
    if (!isValidPath) {
      setUrlValidationError('URL must start with https://, http://, or /models/...');
      return;
    }
    setUrlValidationError(null);
    onUpdateModelConfig((prev) => ({
      ...prev,
      src: trimmed,
      enabled: true,
    }));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center sm:justify-end p-0 sm:p-4 pointer-events-none"
          role="dialog"
          aria-modal="true"
          aria-label="Assam 3D Model, Visual Graphic Engine and Material Studio"
        >
          {/* Scrim without blur so 3D map & Three.js WebGL stay crisp and smooth */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 pointer-events-auto"
          />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={`relative z-10 pointer-events-auto w-full sm:w-[468px] max-w-full rounded-t-3xl sm:rounded-2xl shadow-2xl border overflow-hidden flex flex-col max-h-[68dvh] sm:max-h-[calc(100vh-5.5rem)] pb-safe ${
              isDark
                ? 'bg-[#14171d] text-white border-white/15 shadow-black/80'
                : 'bg-white text-slate-900 border-slate-200 shadow-xl'
            }`}
          >
            {/* Mobile Sheet Drag Handle */}
            <div className="sm:hidden flex justify-center pt-2 pb-0.5 shrink-0">
              <div className={`w-10 h-1 rounded-full ${isDark ? 'bg-white/20' : 'bg-slate-300'}`} />
            </div>

            {/* Header */}
            <div
              className={`px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0 ${
                isDark ? 'border-white/10 bg-[#1a1e26]' : 'border-slate-200 bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${
                    isDark
                      ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
                      : 'bg-cyan-50 text-cyan-700 border-cyan-200'
                  }`}
                >
                  <Box className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm sm:text-base truncate">
                    Assam 3D Studio &amp; Graphic Engine
                  </h3>
                  <p className={`text-[11px] truncate ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    5 GLB models · PBR materials · Auto-configured city output
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className={`min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  isDark
                    ? 'hover:bg-white/10 text-slate-300 hover:text-white'
                    : 'hover:bg-slate-200/80 text-slate-600 hover:text-slate-900'
                }`}
                title="Close configurator (Esc)"
                aria-label="Close configurator"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 3-Tab Switcher */}
            <div
              className={`flex items-center p-1.5 border-b gap-1 text-xs shrink-0 ${
                isDark ? 'border-white/10 bg-[#101318]' : 'border-slate-200 bg-slate-100'
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveTab('model')}
                className={`flex-1 min-h-[36px] py-1.5 px-2 rounded-lg font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  activeTab === 'model'
                    ? isDark
                      ? 'bg-cyan-600 text-white shadow-xs font-semibold'
                      : 'bg-white text-slate-900 shadow-xs font-semibold border border-slate-200'
                    : isDark
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Box className="w-3.5 h-3.5 shrink-0" />
                <span>3D Models (5)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('materials')}
                className={`flex-1 min-h-[36px] py-1.5 px-2 rounded-lg font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  activeTab === 'materials'
                    ? isDark
                      ? 'bg-cyan-600 text-white shadow-xs font-semibold'
                      : 'bg-white text-slate-900 shadow-xs font-semibold border border-slate-200'
                    : isDark
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Palette className="w-3.5 h-3.5 shrink-0" />
                <span>Materials &amp; Engine</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('scene')}
                className={`flex-1 min-h-[36px] py-1.5 px-2 rounded-lg font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  activeTab === 'scene'
                    ? isDark
                      ? 'bg-cyan-600 text-white shadow-xs font-semibold'
                      : 'bg-white text-slate-900 shadow-xs font-semibold border border-slate-200'
                    : isDark
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                <span>Assam Scene</span>
              </button>
            </div>

            {/* Body */}
            <div className="p-4 overflow-y-auto scrollbar-thin space-y-4 flex-1 text-xs">
              {activeTab === 'model' && (
                <>
                  {/* Auto-Configure & Assam Fleet Banner */}
                  <div
                    className={`p-3 rounded-xl border space-y-2.5 ${
                      isDark
                        ? 'bg-cyan-950/35 border-cyan-500/30'
                        : 'bg-cyan-50/80 border-cyan-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-xs flex items-center gap-1.5">
                          <Wand2 className={`w-3.5 h-3.5 shrink-0 ${accentText}`} />
                          <span className="truncate">Assam Auto-Configuration Engine</span>
                        </div>
                        <p className={`text-[11px] mt-0.5 leading-snug ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                          Auto-matches all 5 Assam 3D GLB assets, PBR materials &amp; lighting to live Guwahati landmarks like San Francisco.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={onToggleAutoConfigureAssam}
                        className={`px-2.5 min-h-[32px] rounded-lg text-[11px] font-semibold cursor-pointer transition-colors shrink-0 ${
                          autoConfigureAssam
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            : isDark
                              ? 'bg-white/10 hover:bg-white/20 text-slate-200'
                              : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                        }`}
                      >
                        {autoConfigureAssam ? 'Auto: On' : 'Auto: Off'}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={onAutoConfigureAllAssam}
                        className="px-3 min-h-[36px] rounded-lg text-[11px] font-bold bg-cyan-600 hover:bg-cyan-500 text-white flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                      >
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span>Auto-Configure All for Assam</span>
                      </button>

                      <button
                        type="button"
                        onClick={onToggleAssamFleet}
                        className={`px-3 min-h-[36px] rounded-lg text-[11px] font-semibold border flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                          assamFleetEnabled
                            ? isDark
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : isDark
                              ? 'bg-white/10 hover:bg-white/20 text-slate-200 border-white/15'
                              : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {assamFleetEnabled
                            ? `All 5 Models Active (${assamFleetInstances.length})`
                            : 'Mount All 5 Models'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Mounted All-Assam 3D Models Fleet List */}
                  {assamFleetEnabled && assamFleetInstances.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold">Anchored Assam 3D Models on Map</span>
                        <span className={`font-mono tabular-nums ${emeraldText}`}>
                          {assamFleetInstances.length} active
                        </span>
                      </div>
                      <div className="space-y-1.5 max-h-[176px] overflow-y-auto scrollbar-thin pr-0.5">
                        {assamFleetInstances.map((inst) => (
                          <div
                            key={inst.modelId}
                            className={`px-2.5 py-2 rounded-xl border flex items-center justify-between gap-2 ${
                              modelConfig.src === inst.src
                                ? isDark
                                  ? 'bg-cyan-500/15 border-cyan-500/40'
                                  : 'bg-cyan-50 border-cyan-300'
                                : isDark
                                  ? 'bg-white/5 border-white/10'
                                  : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="font-semibold text-[11.5px] truncate">{inst.name}</div>
                              <div className={`text-[10.5px] truncate ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                                {inst.anchorLabel} · {inst.scale.toFixed(0)}x
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateModelConfig((prev) => ({
                                  ...prev,
                                  enabled: true,
                                  src: inst.src,
                                  lat: inst.lat,
                                  lng: inst.lng,
                                  altitude: inst.altitude,
                                  scale: inst.scale,
                                  heading: inst.heading,
                                  tilt: inst.tilt,
                                  roll: inst.roll,
                                  anchorLabel: inst.anchorLabel,
                                }));
                                onFlyToFleetInstance(inst);
                              }}
                              className={`px-2.5 min-h-[30px] rounded-lg text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap ${
                                isDark
                                  ? 'bg-white/10 hover:bg-white/20 text-cyan-300'
                                  : 'bg-white hover:bg-slate-100 text-cyan-700 border border-slate-300'
                              }`}
                            >
                              <Navigation className="w-3 h-3" />
                              <span>Fly</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Assam 5-Asset Library Picker */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs">Assam 3D Model Library</span>
                      <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        Core glTF 2.0 PBR
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {ASSAM_3D_MODEL_CATALOG.map((asset) => {
                        const isSelected = modelConfig.src === asset.src;
                        return (
                          <button
                            key={asset.id}
                            type="button"
                            onClick={() =>
                              onUpdateModelConfig((prev) => ({
                                ...prev,
                                enabled: true,
                                src: asset.src,
                                scale: asset.defaultScale,
                                altitude: asset.defaultAltitude,
                                altitudeMode: asset.altitudeMode,
                                heading: asset.heading,
                                tilt: asset.tilt,
                                roll: asset.roll,
                              }))
                            }
                            className={`p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                              isSelected
                                ? isDark
                                  ? 'bg-cyan-600/25 border-cyan-400 text-white'
                                  : 'bg-cyan-50 border-cyan-500 text-slate-900'
                                : isDark
                                  ? 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/10'
                                  : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                            }`}
                          >
                            <div className="font-semibold text-[11.5px] truncate">{asset.name}</div>
                            <div className={`text-[10px] truncate ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                              {asset.role} · {asset.defaultScale}x
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Single Focused Model Anchor & Status */}
                  <div
                    className={`p-3 rounded-xl border space-y-2 ${
                      isDark ? 'bg-black/25 border-white/10' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-xs truncate">
                          {modelConfig.enabled
                            ? `Focused Asset: ${activeAssetDef.shortName}`
                            : 'Focused Model Overlay Paused'}
                        </div>
                        <div className={`text-[11px] font-mono tabular-nums truncate mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                          {modelConfig.lat !== 0 || modelConfig.lng !== 0
                            ? `${modelConfig.lat.toFixed(4)}, ${modelConfig.lng.toFixed(4)} · ${modelConfig.anchorLabel}`
                            : 'Anchor to Guwahati or active landmark'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateModelConfig((prev) => ({ ...prev, enabled: !prev.enabled }))
                        }
                        className={`px-3 min-h-[32px] rounded-lg font-bold text-[11px] transition-colors cursor-pointer shrink-0 ${
                          modelConfig.enabled
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            : isDark
                              ? 'bg-white/15 hover:bg-white/25 text-white'
                              : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                        }`}
                      >
                        {modelConfig.enabled ? 'Enabled' : 'Enable'}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={onPlaceModelInGuwahati}
                        className={`px-2.5 min-h-[34px] rounded-lg text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                          isDark
                            ? 'bg-white/10 hover:bg-white/20 text-slate-100'
                            : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-300'
                        }`}
                      >
                        <Compass className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {selectedCityId === 'guwahati'
                            ? 'Place in Guwahati'
                            : 'Switch to Guwahati & Place'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={onPlaceModelAtActiveLocation}
                        className={`px-2.5 min-h-[34px] rounded-lg text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                          isDark
                            ? 'bg-white/10 hover:bg-white/20 text-slate-100'
                            : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-300'
                        }`}
                      >
                        <Navigation className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate max-w-[165px]">
                          Anchor: {activeLandmarkName || selectedCityName}
                        </span>
                      </button>

                      {modelConfig.enabled && (modelConfig.lat !== 0 || modelConfig.lng !== 0) && (
                        <button
                          type="button"
                          onClick={onFlyToModel}
                          className={`px-2.5 min-h-[34px] rounded-lg text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors border ${
                            isDark
                              ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/30'
                              : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-300'
                          }`}
                        >
                          <span>Fly to Model</span>
                        </button>
                      )}
                    </div>

                    {modelConfig.enabled && (modelStatus === 'ready' || modelStatus === 'error') && (
                      <div
                        className={`flex items-center gap-1.5 text-[11px] pt-0.5 ${
                          modelStatus === 'error'
                            ? isDark
                              ? 'text-rose-300'
                              : 'text-rose-700'
                            : emeraldText
                        }`}
                      >
                        {modelStatus === 'error' ? (
                          <>
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{modelError || 'Unable to render this glTF/GLB URL.'}</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Core glTF PBR mesh active on 3D map — click model to toggle spin</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Custom GLB / glTF Asset URL */}
                  <div className="space-y-1.5">
                    <label htmlFor="assam-glb-url" className="font-semibold text-xs block">
                      Custom glTF / GLB Asset URL
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        id="assam-glb-url"
                        type="text"
                        value={customUrlInput}
                        onChange={(e) => {
                          setCustomUrlInput(e.target.value);
                          if (urlValidationError) setUrlValidationError(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleApplyCustomUrl();
                          }
                        }}
                        placeholder="/models/assam_spire.glb or https://.../model.glb"
                        className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-xl border font-mono text-[11px] focus:outline-none focus:ring-2 focus:ring-cyan-500 ${
                          isDark
                            ? 'bg-black/40 border-white/15 text-white placeholder-slate-400'
                            : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-500'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={handleApplyCustomUrl}
                        className="px-4 min-h-[38px] rounded-xl font-semibold text-xs bg-cyan-600 hover:bg-cyan-500 text-white cursor-pointer shrink-0"
                      >
                        Load
                      </button>
                    </div>
                    {urlValidationError && (
                      <p className={`text-[11px] ${isDark ? 'text-rose-300' : 'text-rose-700'}`}>
                        {urlValidationError}
                      </p>
                    )}
                  </div>

                  {/* Scale, Altitude & Orientation */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[11px]">
                        <label htmlFor="assam-model-scale" className="font-semibold">
                          Model Scale
                        </label>
                        <span className={`font-mono tabular-nums font-semibold ${accentText}`}>
                          {modelConfig.scale.toFixed(1)}x
                        </span>
                      </div>
                      <input
                        id="assam-model-scale"
                        type="range"
                        min="0.5"
                        max="60"
                        step="0.5"
                        value={modelConfig.scale}
                        onChange={(e) =>
                          onUpdateModelConfig((prev) => ({
                            ...prev,
                            scale: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-cyan-500 cursor-pointer"
                      />
                      <div className="flex items-center gap-1 pt-0.5">
                        {[4, 12, 28, 48].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() =>
                              onUpdateModelConfig((prev) => ({ ...prev, scale: preset }))
                            }
                            className={`flex-1 py-1 rounded-md text-[10px] font-mono tabular-nums border cursor-pointer transition-colors ${
                              Math.abs(modelConfig.scale - preset) < 0.1
                                ? 'bg-cyan-600 text-white border-cyan-500 font-bold'
                                : isDark
                                  ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {preset}x
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[11px]">
                        <label htmlFor="assam-model-alt" className="font-semibold">
                          Altitude Offset
                        </label>
                        <span className={`font-mono tabular-nums font-semibold ${accentText}`}>
                          {modelConfig.altitude}m
                        </span>
                      </div>
                      <input
                        id="assam-model-alt"
                        type="range"
                        min="0"
                        max="400"
                        step="5"
                        value={modelConfig.altitude}
                        onChange={(e) =>
                          onUpdateModelConfig((prev) => ({
                            ...prev,
                            altitude: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-cyan-500 cursor-pointer"
                      />
                      <div className="flex items-center gap-1 pt-0.5">
                        {[0, 15, 60, 150].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() =>
                              onUpdateModelConfig((prev) => ({ ...prev, altitude: preset }))
                            }
                            className={`flex-1 py-1 rounded-md text-[10px] font-mono tabular-nums border cursor-pointer transition-colors ${
                              modelConfig.altitude === preset
                                ? 'bg-cyan-600 text-white border-cyan-500 font-bold'
                                : isDark
                                  ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                                  : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {preset}m
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Orientation Sliders */}
                  <div
                    className={`p-3 rounded-xl border space-y-2.5 ${
                      isDark ? 'bg-black/25 border-white/10' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-xs">3D Orientation</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateModelConfig((prev) => ({
                              ...prev,
                              autoSpin: !prev.autoSpin,
                            }))
                          }
                          className={`px-2.5 min-h-[30px] rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                            modelConfig.autoSpin
                              ? 'bg-cyan-600 text-white'
                              : isDark
                                ? 'bg-white/10 hover:bg-white/20 text-slate-200'
                                : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                          }`}
                        >
                          {modelConfig.autoSpin ? (
                            <>
                              <Pause className="w-3 h-3" />
                              <span>Spinning</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3 h-3" />
                              <span>Auto-Spin</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={onResetModelDefaults}
                          className={`px-2.5 min-h-[30px] rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer ${
                            isDark
                              ? 'hover:bg-white/10 text-slate-300'
                              : 'hover:bg-slate-200 text-slate-700'
                          }`}
                          title="Reset Model Defaults"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Reset</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span>Heading</span>
                          <span className={`font-mono tabular-nums ${accentText}`}>
                            {Math.round(modelConfig.heading)}°
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="360"
                          step="1"
                          value={modelConfig.heading}
                          onChange={(e) =>
                            onUpdateModelConfig((prev) => ({
                              ...prev,
                              heading: Number(e.target.value),
                            }))
                          }
                          className="w-full accent-cyan-500 cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span>Tilt</span>
                          <span className={`font-mono tabular-nums ${accentText}`}>
                            {Math.round(modelConfig.tilt)}°
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="360"
                          step="1"
                          value={modelConfig.tilt}
                          onChange={(e) =>
                            onUpdateModelConfig((prev) => ({
                              ...prev,
                              tilt: Number(e.target.value),
                            }))
                          }
                          className="w-full accent-cyan-500 cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span>Roll</span>
                          <span className={`font-mono tabular-nums ${accentText}`}>
                            {Math.round(modelConfig.roll)}°
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="360"
                          step="1"
                          value={modelConfig.roll}
                          onChange={(e) =>
                            onUpdateModelConfig((prev) => ({
                              ...prev,
                              roll: Number(e.target.value),
                            }))
                          }
                          className="w-full accent-cyan-500 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'materials' && (
                <>
                  {/* Live Three.js PBR Studio Viewport */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-xs">Live PBR Material Viewport</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewSpin((p) => !p)}
                          className={`px-2 py-1 rounded-md text-[10.5px] font-semibold border cursor-pointer ${
                            previewSpin
                              ? 'bg-cyan-600 text-white border-cyan-500'
                              : isDark
                                ? 'bg-white/5 border-white/15 text-slate-300'
                                : 'bg-slate-100 border-slate-300 text-slate-700'
                          }`}
                        >
                          {previewSpin ? 'Turntable: On' : 'Turntable: Off'}
                        </button>
                      </div>
                    </div>
                    <AssamVisualStudioPreview
                      modelSrc={modelConfig.src || DEFAULT_ASSAM_MODEL_SRC}
                      modelName={activeAssetDef.name}
                      materialSettings={materialSettings}
                      autoSpin={previewSpin}
                      isDark={isDark}
                    />
                  </div>

                  {/* Quick Asset Switcher Strip inside Materials tab */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {ASSAM_3D_MODEL_CATALOG.map((asset) => (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() =>
                          onUpdateModelConfig((prev) => ({
                            ...prev,
                            src: asset.src,
                          }))
                        }
                        className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-semibold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          modelConfig.src === asset.src
                            ? 'bg-cyan-600 text-white border-cyan-500'
                            : isDark
                              ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                              : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {asset.shortName}
                      </button>
                    ))}
                  </div>

                  {/* Visual Graphic Engine Lighting & Atmosphere Presets */}
                  <div className="space-y-1.5">
                    <span className="font-semibold text-xs block">
                      Visual Graphic Engine Preset (Map + Lighting)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {VISUAL_ENGINE_PRESETS.map((preset) => {
                        const active = materialSettings.visualPresetId === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => onSelectVisualPreset(preset.id)}
                            className={`p-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                              active
                                ? isDark
                                  ? 'bg-cyan-600/25 border-cyan-400 text-white'
                                  : 'bg-cyan-50 border-cyan-500 text-slate-900'
                                : isDark
                                  ? 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/10'
                                  : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[11.5px] truncate">{preset.name}</span>
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0"
                                style={{ backgroundColor: preset.keyLightHex }}
                              />
                            </div>
                            <div className={`text-[10px] truncate mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                              {preset.mapMode} · {preset.subtitle}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* PBR Material Finish Profiles */}
                  <div className="space-y-1.5">
                    <span className="font-semibold text-xs block">
                      PBR Surface Material Palette (Applied to 3D Map &amp; Studio)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {GRAPHIC_MATERIAL_PROFILES.map((profile) => {
                        const active = materialSettings.materialProfileId === profile.id;
                        return (
                          <button
                            key={profile.id}
                            type="button"
                            onClick={() => onSelectMaterialProfile(profile.id)}
                            className={`p-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                              active
                                ? isDark
                                  ? 'bg-emerald-600/20 border-emerald-400 text-white'
                                  : 'bg-emerald-50 border-emerald-500 text-slate-900'
                                : isDark
                                  ? 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/10'
                                  : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[11.5px] truncate">{profile.name}</span>
                              <span className="flex items-center gap-0.5 shrink-0">
                                {profile.swatchHex.map((hex) => (
                                  <span
                                    key={hex}
                                    className="w-2.5 h-2.5 rounded-full border border-black/20"
                                    style={{ backgroundColor: hex }}
                                  />
                                ))}
                              </span>
                            </div>
                            <div className={`text-[10px] truncate mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                              {profile.subtitle}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Live PBR Shader & Render Quality Sliders */}
                  <div
                    className={`p-3 rounded-xl border space-y-3 ${
                      isDark ? 'bg-black/25 border-white/10' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span>Metalness Offset</span>
                          <span className={`font-mono tabular-nums ${accentText}`}>
                            {materialSettings.metalnessBoost >= 0 ? '+' : ''}
                            {materialSettings.metalnessBoost.toFixed(2)}
                          </span>
                        </div>
                        <input
                          type="range"
                          min="-0.3"
                          max="0.5"
                          step="0.05"
                          value={materialSettings.metalnessBoost}
                          onChange={(e) =>
                            onUpdateMaterialSettings((prev) => ({
                              ...prev,
                              metalnessBoost: Number(e.target.value),
                            }))
                          }
                          className="w-full accent-cyan-500 cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span>Surface Roughness</span>
                          <span className={`font-mono tabular-nums ${accentText}`}>
                            {materialSettings.roughnessOverride.toFixed(2)}
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0.1"
                          max="0.95"
                          step="0.05"
                          value={materialSettings.roughnessOverride}
                          onChange={(e) =>
                            onUpdateMaterialSettings((prev) => ({
                              ...prev,
                              roughnessOverride: Number(e.target.value),
                            }))
                          }
                          className="w-full accent-cyan-500 cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span>Clearcoat Gloss</span>
                          <span className={`font-mono tabular-nums ${accentText}`}>
                            {materialSettings.clearcoat.toFixed(2)}
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={materialSettings.clearcoat}
                          onChange={(e) =>
                            onUpdateMaterialSettings((prev) => ({
                              ...prev,
                              clearcoat: Number(e.target.value),
                            }))
                          }
                          className="w-full accent-cyan-500 cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span>Beacon Emissive</span>
                          <span className={`font-mono tabular-nums ${accentText}`}>
                            {materialSettings.emissiveIntensity.toFixed(2)}x
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0.2"
                          max="2.2"
                          step="0.05"
                          value={materialSettings.emissiveIntensity}
                          onChange={(e) =>
                            onUpdateMaterialSettings((prev) => ({
                              ...prev,
                              emissiveIntensity: Number(e.target.value),
                            }))
                          }
                          className="w-full accent-cyan-500 cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-1">
                        {(['high', 'balanced', 'eco'] as const).map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() =>
                              onUpdateMaterialSettings((prev) => ({ ...prev, renderQuality: q }))
                            }
                            className={`px-2.5 py-1 rounded-md text-[10.5px] font-semibold capitalize border cursor-pointer ${
                              materialSettings.renderQuality === q
                                ? 'bg-cyan-600 text-white border-cyan-500'
                                : isDark
                                  ? 'bg-white/5 border-white/10 text-slate-300'
                                  : 'bg-white border-slate-300 text-slate-700'
                            }`}
                          >
                            {q}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateMaterialSettings((prev) => ({ ...prev, wireframe: !prev.wireframe }))
                          }
                          className={`px-2.5 py-1 rounded-md text-[10.5px] font-semibold border cursor-pointer ${
                            materialSettings.wireframe
                              ? 'bg-amber-600 text-white border-amber-500'
                              : isDark
                                ? 'bg-white/5 border-white/10 text-slate-300'
                                : 'bg-white border-slate-300 text-slate-700'
                          }`}
                        >
                          Wireframe
                        </button>
                        <button
                          type="button"
                          onClick={onResetMaterialSettings}
                          className={`px-2.5 py-1 rounded-md text-[10.5px] font-semibold border cursor-pointer flex items-center gap-1 ${
                            isDark
                              ? 'bg-white/10 border-white/10 text-slate-200 hover:bg-white/15'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Reset</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'scene' && (
                <>
                  {/* Assam State 3D Terrain & Boundary Extent */}
                  <div
                    className={`p-3 rounded-xl border space-y-2.5 ${
                      isDark
                        ? 'bg-emerald-950/30 border-emerald-500/30'
                        : 'bg-emerald-50/75 border-emerald-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Mountain className={`w-4 h-4 shrink-0 ${emeraldText}`} />
                      <div>
                        <div className="font-bold text-xs">Assam Regional 3D View</div>
                        <div className={`text-[11px] ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                          Frame Assam terrain &amp; toggle the 3D extent polygon
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={onFrameAssamRegion}
                        disabled={isLoadingAssamRegion}
                        className="px-3 min-h-[36px] rounded-lg text-[11px] font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        {isLoadingAssamRegion ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Navigation className="w-3.5 h-3.5" />
                        )}
                        <span>Frame Assam 3D Overview</span>
                      </button>

                      <button
                        type="button"
                        onClick={onToggleAssamBoundary}
                        disabled={isLoadingAssamRegion}
                        className={`px-3 min-h-[36px] rounded-lg text-[11px] font-semibold border flex items-center gap-1.5 cursor-pointer transition-colors ${
                          assamBoundaryEnabled
                            ? 'bg-cyan-600 text-white border-cyan-500'
                            : isDark
                              ? 'bg-white/10 border-white/15 text-slate-100 hover:bg-white/20'
                              : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                        }`}
                      >
                        <span>
                          {assamBoundaryEnabled
                            ? '3D Extent Polygon: On'
                            : assamRegionResolved
                              ? '3D Extent Polygon: Off'
                              : 'Show Assam 3D Bounds'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Map Rendering Mode & Labels */}
                  <div className="space-y-2">
                    <span className="font-semibold text-xs block">3D Map Surface &amp; Labels</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(['HYBRID', 'SATELLITE', 'ROADMAP'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => onChangeMapMode(mode)}
                          className={`px-3 min-h-[36px] rounded-lg text-[11px] font-semibold border flex items-center gap-1.5 cursor-pointer transition-colors ${
                            mapMode === mode
                              ? 'bg-cyan-600 text-white border-cyan-500'
                              : isDark
                                ? 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/15'
                                : 'bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100'
                          }`}
                        >
                          <Layers className="w-3 h-3" />
                          <span>{mode}</span>
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={onToggleLabelsDisabled}
                        className={`ml-auto px-3 min-h-[36px] rounded-lg text-[11px] font-semibold border flex items-center gap-1.5 cursor-pointer transition-colors ${
                          !labelsDisabled
                            ? isDark
                              ? 'bg-white/10 border-white/20 text-white'
                              : 'bg-slate-200 border-slate-300 text-slate-900'
                            : isDark
                              ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                              : 'bg-amber-50 border-amber-300 text-amber-900'
                        }`}
                      >
                        {labelsDisabled ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Labels Hidden</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Labels Visible</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Camera Altitude Mode */}
                  <div className="space-y-1.5">
                    <span className="font-semibold text-xs block">Camera Altitude Reference</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'RELATIVE_TO_MESH', label: 'Relative to Mesh' },
                          { id: 'CLAMP_TO_GROUND', label: 'Clamp to Ground' },
                          { id: 'ABSOLUTE', label: 'Absolute (MSL)' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onChangeAltitudeMode(m.id)}
                          className={`min-h-[36px] py-1.5 px-2 rounded-lg text-[11px] font-medium border cursor-pointer transition-colors ${
                            altitudeMode === m.id
                              ? 'bg-cyan-600 text-white border-cyan-500 font-semibold'
                              : isDark
                                ? 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/15'
                                : 'bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Camera Geometry Sliders */}
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <label htmlFor="scene-range-scale" className="font-semibold">
                          Camera Range Scale
                        </label>
                        <span className={`font-mono tabular-nums font-semibold ${accentText}`}>
                          {customRangeMultiplier.toFixed(2)}x
                        </span>
                      </div>
                      <input
                        id="scene-range-scale"
                        type="range"
                        min="0.5"
                        max="2.5"
                        step="0.05"
                        value={customRangeMultiplier}
                        onChange={(e) => onChangeRangeMultiplier(Number(e.target.value))}
                        className="w-full accent-cyan-500 cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <label htmlFor="scene-tilt-angle" className="font-semibold">
                          3D Tilt Angle
                        </label>
                        <span className={`font-mono tabular-nums font-semibold ${accentText}`}>
                          {customTiltOverride !== null ? `${customTiltOverride}°` : 'Auto'}
                        </span>
                      </div>
                      <input
                        id="scene-tilt-angle"
                        type="range"
                        min="15"
                        max="85"
                        step="1"
                        value={customTiltOverride ?? 58}
                        onChange={(e) => onChangeTiltOverride(Number(e.target.value))}
                        className="w-full accent-cyan-500 cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <label htmlFor="scene-alt-offset" className="font-semibold">
                          Mesh Altitude Offset
                        </label>
                        <span className={`font-mono tabular-nums font-semibold ${accentText}`}>
                          {customAltitudeOffset !== null ? `${customAltitudeOffset}m` : 'Auto'}
                        </span>
                      </div>
                      <input
                        id="scene-alt-offset"
                        type="range"
                        min="0"
                        max="400"
                        step="10"
                        value={customAltitudeOffset ?? 20}
                        onChange={(e) => onChangeAltitudeOffset(Number(e.target.value))}
                        className="w-full accent-cyan-500 cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={onResetSceneSettings}
                      className={`px-3 min-h-[36px] rounded-lg text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                        isDark
                          ? 'bg-white/10 hover:bg-white/20 text-slate-200'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200'
                      }`}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Camera Defaults</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
