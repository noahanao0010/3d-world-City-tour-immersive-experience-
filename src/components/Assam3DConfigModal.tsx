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
} from 'lucide-react';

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
  const [activeTab, setActiveTab] = useState<'model' | 'scene'>('model');
  const [customUrlInput, setCustomUrlInput] = useState<string>(modelConfig.src);
  const [urlValidationError, setUrlValidationError] = useState<string | null>(null);

  useEffect(() => {
    setCustomUrlInput(modelConfig.src);
    setUrlValidationError(null);
  }, [modelConfig.src]);

  const accentText = isDark ? 'text-cyan-400' : 'text-cyan-700';
  const emeraldText = isDark ? 'text-emerald-400' : 'text-emerald-700';

  const handleApplyCustomUrl = () => {
    const trimmed = customUrlInput.trim();
    if (!trimmed) {
      setUrlValidationError('Please enter a .glb or .gltf URL.');
      return;
    }
    const isValidPath =
      trimmed.startsWith('/') ||
      /^https?:\/\/.+/i.test(trimmed);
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
          aria-label="Assam 3D Model and Render Configure"
        >
          {/* Light translucent backdrop that keeps the 3D scene clearly visible for live slider tuning */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/25 pointer-events-auto"
          />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={`relative z-10 pointer-events-auto w-full sm:w-[440px] max-w-full rounded-t-3xl sm:rounded-2xl shadow-2xl border overflow-hidden flex flex-col max-h-[60dvh] sm:max-h-[calc(100vh-5.5rem)] pb-safe ${
              isDark
                ? 'bg-[#181a1d]/95 backdrop-blur-xl text-white border-white/15 shadow-black/80'
                : 'bg-white/95 backdrop-blur-xl text-slate-900 border-slate-200 shadow-xl'
            }`}
          >
            {/* Mobile Sheet Drag Handle */}
            <div className="sm:hidden flex justify-center pt-2 pb-0.5 shrink-0">
              <div className={`w-10 h-1 rounded-full ${isDark ? 'bg-white/20' : 'bg-slate-300'}`} />
            </div>

            {/* Header */}
            <div
              className={`px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0 ${
                isDark ? 'border-white/10 bg-white/5' : 'border-slate-100 bg-slate-50/90'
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
                    Assam 3D Model &amp; Render
                  </h3>
                  <p className={`text-[11px] truncate ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Live glTF/GLB model, Assam bounds &amp; 3D camera settings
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

            {/* Segmented Tab Switcher */}
            <div
              className={`flex items-center p-1.5 border-b gap-1 text-xs shrink-0 ${
                isDark ? 'border-white/10 bg-black/25' : 'border-slate-200/80 bg-slate-100/80'
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveTab('model')}
                className={`flex-1 min-h-[36px] py-1.5 px-3 rounded-lg font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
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
                <span>3D Model (GLB)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('scene')}
                className={`flex-1 min-h-[36px] py-1.5 px-3 rounded-lg font-medium transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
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
                <span>Assam &amp; 3D Scene</span>
              </button>
            </div>

            {/* Body */}
            <div className="p-4 overflow-y-auto scrollbar-thin space-y-4 flex-1 text-xs">
              {activeTab === 'model' ? (
                <>
                  {/* Assam Quick Action & Status Section */}
                  <div
                    className={`p-3 rounded-xl border space-y-2.5 ${
                      isDark
                        ? 'bg-cyan-950/35 border-cyan-500/30'
                        : 'bg-cyan-50/75 border-cyan-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-xs truncate">
                          {modelConfig.enabled
                            ? `3D Model Active (${modelConfig.anchorLabel || 'Custom Position'})`
                            : '3D Model Overlay Disabled'}
                        </div>
                        <div className={`text-[11px] font-mono tabular-nums truncate mt-0.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                          {modelConfig.lat !== 0 || modelConfig.lng !== 0
                            ? `${modelConfig.lat.toFixed(4)}, ${modelConfig.lng.toFixed(4)} · ${modelConfig.altitudeMode}`
                            : 'Place in Guwahati, Assam or at active landmark'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateModelConfig((prev) => ({ ...prev, enabled: !prev.enabled }))
                        }
                        className={`px-3 min-h-[34px] rounded-lg font-bold text-[11px] transition-colors cursor-pointer shrink-0 ${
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
                        className="px-3 min-h-[36px] rounded-lg text-[11px] font-semibold bg-cyan-600 hover:bg-cyan-500 text-white flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {selectedCityId === 'guwahati'
                            ? 'Place in Guwahati, Assam'
                            : 'Switch to Assam & Place 3D Model'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={onPlaceModelAtActiveLocation}
                        className={`px-3 min-h-[36px] rounded-lg text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                          isDark
                            ? 'bg-white/10 hover:bg-white/20 text-slate-100'
                            : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-300'
                        }`}
                      >
                        <Compass className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate max-w-[180px]">
                          Anchor to {activeLandmarkName || selectedCityName}
                        </span>
                      </button>

                      {modelConfig.enabled && (modelConfig.lat !== 0 || modelConfig.lng !== 0) && (
                        <button
                          type="button"
                          onClick={onFlyToModel}
                          className={`px-3 min-h-[36px] rounded-lg text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors border ${
                            isDark
                              ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/30'
                              : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-300'
                          }`}
                        >
                          <Navigation className="w-3.5 h-3.5 shrink-0" />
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
                            <span>{modelError || 'Unable to render this glTF/GLB URL (check CORS or format).'}</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>3D glTF mesh active on map — click the 3D model to toggle spin</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {/* GLB / glTF Model Source */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="assam-glb-url" className="font-semibold text-xs">
                        glTF / GLB Asset URL
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomUrlInput(DEFAULT_ASSAM_MODEL_SRC);
                          setUrlValidationError(null);
                          onUpdateModelConfig((prev) => ({
                            ...prev,
                            src: DEFAULT_ASSAM_MODEL_SRC,
                          }));
                        }}
                        className={`text-[11px] font-medium hover:underline cursor-pointer ${accentText}`}
                      >
                        Use Assam Heritage Spire
                      </button>
                    </div>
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

                  {/* Altitude Mode */}
                  <div className="space-y-1.5">
                    <span className="font-semibold text-xs block">Model Altitude Mode</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {(
                        [
                          { id: 'RELATIVE_TO_MESH', label: 'Rel. Mesh' },
                          { id: 'RELATIVE_TO_GROUND', label: 'Rel. Ground' },
                          { id: 'CLAMP_TO_GROUND', label: 'Clamp Ground' },
                          { id: 'ABSOLUTE', label: 'Absolute' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            onUpdateModelConfig((prev) => ({
                              ...prev,
                              altitudeMode: opt.id,
                            }))
                          }
                          className={`min-h-[36px] py-1.5 px-2 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                            modelConfig.altitudeMode === opt.id
                              ? 'bg-cyan-600 text-white border-cyan-500 font-semibold'
                              : isDark
                                ? 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/15'
                                : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Scale & Altitude Sliders */}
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

                  {/* Orientation Sliders (Roll -> Tilt -> Heading) */}
                  <div
                    className={`p-3 rounded-xl border space-y-2.5 ${
                      isDark ? 'bg-black/25 border-white/10' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-xs">
                        3D Orientation (Roll / Tilt / Heading)
                      </span>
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
                          onClick={() =>
                            onUpdateModelConfig((prev) => ({
                              ...prev,
                              heading: 0,
                              tilt: 270,
                              roll: 0,
                              autoSpin: false,
                            }))
                          }
                          className={`min-w-[30px] min-h-[30px] rounded-lg flex items-center justify-center cursor-pointer ${
                            isDark
                              ? 'hover:bg-white/10 text-slate-300'
                              : 'hover:bg-slate-200 text-slate-700'
                          }`}
                          title="Reset Orientation"
                          aria-label="Reset Orientation"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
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

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={onResetModelDefaults}
                      className={`px-3 min-h-[34px] rounded-lg text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                        isDark
                          ? 'bg-white/10 hover:bg-white/20 text-slate-200'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200'
                      }`}
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset Model Defaults</span>
                    </button>
                  </div>
                </>
              ) : (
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
