import React, { useMemo, useRef, useState } from 'react';
import {
  ARTERIAL_ROADS,
  BUILDING_BLOCKS,
  DRIVER_ORIGIN,
  HIGHWAY_ROADS,
  MAP_HEIGHT,
  MAP_WIDTH,
  PARK_POLYGONS,
  ROAD_LABELS,
  SECONDARY_ROADS,
  WATER_PATHS,
} from '../data/mapData';
import {
  AppScreen,
  DominantHand,
  MapPoint,
  PlaceItem,
  PoiCategory,
  RouteOption,
  TrackedFriend,
} from '../types/navigation';
import { getCategoryPinHex } from './CategoryIcon';

export type MapLayerMode = 'standar' | 'lalu_lintas' | 'minimal';

interface InteractiveMapProps {
  screen: AppScreen;
  isDark: boolean;
  mapLayer: MapLayerMode;
  places: PlaceItem[];
  activeCategory: PoiCategory | null;
  selectedPlace: PlaceItem | null;
  routes: RouteOption[];
  activeRouteId: string | null;
  driverPosition: MapPoint;
  driverAngle: number;
  panOffset: MapPoint;
  zoom: number;
  showThumbZone: boolean;
  dominantHand: DominantHand;
  trackedFriend: TrackedFriend | null;
  offRouteGuide?: { from: MapPoint; to: MapPoint } | null;
  onPanChange: (next: MapPoint) => void;
  onZoomChange: (next: number) => void;
  onSelectPlace: (place: PlaceItem) => void;
  onSelectRoute: (routeId: string) => void;
  onTapFriend: () => void;
}

export function InteractiveMap({
  screen,
  isDark,
  mapLayer,
  places,
  activeCategory,
  selectedPlace,
  routes,
  activeRouteId,
  driverPosition,
  driverAngle,
  panOffset,
  zoom,
  showThumbZone,
  dominantHand,
  trackedFriend,
  offRouteGuide,
  onPanChange,
  onZoomChange,
  onSelectPlace,
  onSelectRoute,
  onTapFriend,
}: InteractiveMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{ active: boolean; startX: number; startY: number; originX: number; originY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });
  const [isDragging, setIsDragging] = useState(false);

  const isNavigating = screen === 'navigate';

  // Eye-friendly cartography palette (low glare daylight / matte slate night)
  const palette = useMemo(
    () =>
      isDark
        ? {
            bg: '#12161C',
            park: '#192622',
            parkLabel: '#5A8573',
            water: '#162433',
            block: '#191F27',
            roadLocal: '#1F2630',
            roadArterial: '#2A3440',
            roadArterialEdge: '#1A2029',
            roadHighway: '#36393F',
            roadHighwayLine: '#5E6570',
            labelMajor: '#A4B2C2',
            labelMinor: '#6C7A8A',
            labelHalo: '#12161C',
            routeActive: '#5DA2FF',
            routeActiveEdge: '#1A3B6E',
            routeAlt: '#435061',
            routeModerate: '#F59E0B',
            routeSlow: '#EF4444',
            driverDot: '#5DA2FF',
            driverHalo: 'rgba(93, 162, 255, 0.22)',
          }
        : {
            bg: '#ECEFF3',
            park: '#D7E6DA',
            parkLabel: '#4D7358',
            water: '#CFE1F2',
            block: '#E2E6EC',
            roadLocal: '#F8F9FB',
            roadArterial: '#FFFFFF',
            roadArterialEdge: '#D5DCE4',
            roadHighway: '#F2E0BD',
            roadHighwayLine: '#D7B983',
            labelMajor: '#374151',
            labelMinor: '#64748B',
            labelHalo: '#ECEFF3',
            routeActive: '#165CE5',
            routeActiveEdge: '#0E3FA3',
            routeAlt: '#94A3B8',
            routeModerate: '#D97706',
            routeSlow: '#DC2626',
            driverDot: '#165CE5',
            driverHalo: 'rgba(22, 92, 229, 0.16)',
          },
    [isDark]
  );

  // Camera focal center in SVG coordinates
  const focusCenter = useMemo(() => {
    if (isNavigating) {
      // Shift view slightly north of the car so upcoming road sits clearly ahead
      return {
        x: driverPosition.x,
        y: driverPosition.y - 95,
      };
    }
    if (selectedPlace && routes.length > 0) {
      return {
        x: (DRIVER_ORIGIN.x + selectedPlace.position.x) / 2 + panOffset.x,
        y: (DRIVER_ORIGIN.y + selectedPlace.position.y) / 2 + 80 + panOffset.y,
      };
    }
    return {
      x: 465 + panOffset.x,
      y: 660 + panOffset.y,
    };
  }, [isNavigating, driverPosition, selectedPlace, routes.length, panOffset]);

  const effectiveZoom = useMemo(() => {
    if (isNavigating) return 1.85;
    if (selectedPlace && routes.length > 0) return Math.max(0.82, Math.min(1.15, zoom * 0.92));
    return zoom;
  }, [isNavigating, selectedPlace, routes.length, zoom]);

  const viewBox = useMemo(() => {
    const vbW = 460 / effectiveZoom;
    const vbH = 920 / effectiveZoom;
    const x = Math.max(-120, Math.min(MAP_WIDTH - vbW + 120, focusCenter.x - vbW / 2));
    const y = Math.max(-120, Math.min(MAP_HEIGHT - vbH + 120, focusCenter.y - vbH / 2));
    return `${x.toFixed(1)} ${y.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}`;
  }, [effectiveZoom, focusCenter]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (isNavigating) return;
    if ((e.target as HTMLElement).closest('[data-map-interactive="true"]')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: panOffset.x,
      originY: panOffset.y,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragState.current.active || isNavigating) return;
    const scale = 1.15 / effectiveZoom;
    const dx = (e.clientX - dragState.current.startX) * scale;
    const dy = (e.clientY - dragState.current.startY) * scale;
    onPanChange({
      x: Math.max(-280, Math.min(280, dragState.current.originX - dx)),
      y: Math.max(-320, Math.min(280, dragState.current.originY - dy)),
    });
  };

  const handlePointerUp = () => {
    dragState.current.active = false;
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (isNavigating) return;
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    onZoomChange(Math.max(0.7, Math.min(1.9, Number((zoom + delta).toFixed(2)))));
  };

  const activeRoute = routes.find((r) => r.id === activeRouteId) ?? routes[0] ?? null;
  const altRoutes = routes.filter((r) => r.id !== activeRoute?.id);

  // Visible POI pins: show category matches, or key landmarks when idle
  const visiblePins = useMemo(() => {
    if (isNavigating) return selectedPlace ? [selectedPlace] : [];
    const base = activeCategory
      ? places.filter((p) => p.category === activeCategory && !p.shortcutType)
      : places.filter((p) => !p.shortcutType).slice(0, 6);
    if (selectedPlace && !base.some((p) => p.id === selectedPlace.id)) {
      return [...base, selectedPlace];
    }
    return base;
  }, [isNavigating, activeCategory, places, selectedPlace]);

  const toPath = (pts: MapPoint[]) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      className={`relative w-full h-full overflow-hidden select-none touch-none ${
        isNavigating ? 'cursor-default' : isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{ backgroundColor: palette.bg }}
    >
      <svg
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full block ${isDragging ? '' : 'transition-[viewBox] duration-300 ease-out'}`}
        aria-label="Peta interaktif Jakarta Selatan"
        role="img"
      >
        <defs>
          <filter id="pinShadow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#000000" floodOpacity={isDark ? 0.55 : 0.22} />
          </filter>
        </defs>

        {/* Ground canvas */}
        <rect x="-200" y="-200" width={MAP_WIDTH + 400} height={MAP_HEIGHT + 400} fill={palette.bg} />

        {/* Subtle city blocks */}
        {mapLayer !== 'minimal' && (
          <g opacity={isNavigating ? 0.45 : 1}>
            {BUILDING_BLOCKS.map((b, i) => (
              <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={b.r ?? 4} fill={palette.block} />
            ))}
          </g>
        )}

        {/* Parks */}
        <g opacity={isNavigating ? 0.55 : mapLayer === 'minimal' ? 0.65 : 1}>
          {PARK_POLYGONS.map((park) => (
            <g key={park.id}>
              <polygon points={park.points} fill={palette.park} strokeLinejoin="round" />
              {park.labelPos && !isNavigating && mapLayer !== 'minimal' && (
                <text
                  x={park.labelPos.x}
                  y={park.labelPos.y}
                  textAnchor="middle"
                  fill={palette.parkLabel}
                  fontSize="11"
                  fontWeight="600"
                >
                  {park.name}
                </text>
              )}
            </g>
          ))}
        </g>

        {/* Waterway */}
        {WATER_PATHS.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={palette.water} strokeWidth="26" strokeLinecap="round" />
        ))}

        {/* Local streets */}
        <g opacity={isNavigating ? 0.4 : mapLayer === 'minimal' ? 0.55 : 1}>
          {SECONDARY_ROADS.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={palette.roadLocal} strokeWidth="9" strokeLinecap="round" />
          ))}
        </g>

        {/* Major arterial edges + fills */}
        {ARTERIAL_ROADS.map((d, i) => (
          <g key={i}>
            <path d={d} fill="none" stroke={palette.roadArterialEdge} strokeWidth="22" strokeLinecap="round" />
            <path d={d} fill="none" stroke={palette.roadArterial} strokeWidth="18" strokeLinecap="round" />
          </g>
        ))}

        {/* Highway corridor */}
        {HIGHWAY_ROADS.map((d, i) => (
          <g key={i} opacity={isNavigating ? 0.55 : 0.95}>
            <path d={d} fill="none" stroke={palette.roadHighwayLine} strokeWidth="15" />
            <path d={d} fill="none" stroke={palette.roadHighway} strokeWidth="11" />
          </g>
        ))}

        {/* Live traffic layer overlay */}
        {mapLayer === 'lalu_lintas' && (
          <g strokeLinecap="round" opacity={isDark ? 0.85 : 0.82}>
            <path d="M 420 60 L 420 520" fill="none" stroke="#16A34A" strokeWidth="6" />
            <path d="M 420 520 L 420 710" fill="none" stroke="#D97706" strokeWidth="6" />
            <path d="M 420 710 L 420 1120" fill="none" stroke="#16A34A" strokeWidth="6" />
            <path d="M 80 380 L 410 380" fill="none" stroke="#16A34A" strokeWidth="6" />
            <path d="M 430 380 L 720 380" fill="none" stroke="#DC2626" strokeWidth="6" />
            <path d="M 720 380 L 960 380" fill="none" stroke="#D97706" strokeWidth="6" />
            <path d="M 120 760 L 660 760" fill="none" stroke="#16A34A" strokeWidth="5.5" />
            <path d="M 660 760 L 920 760" fill="none" stroke="#D97706" strokeWidth="5.5" />
            <path d="M 180 900 L 720 900" fill="none" stroke="#16A34A" strokeWidth="5" />
            <path d="M 360 220 L 360 660" fill="none" stroke="#D97706" strokeWidth="5" />
          </g>
        )}

        {/* Street labels (reduced during distraction-free driving & minimal mode) */}
        <g>
          {ROAD_LABELS.filter((lbl) => (isNavigating || mapLayer === 'minimal' ? lbl.major : true)).map((lbl, i) => (
            <text
              key={i}
              x={lbl.x}
              y={lbl.y}
              transform={lbl.rotate ? `rotate(${lbl.rotate} ${lbl.x} ${lbl.y})` : undefined}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={isNavigating ? 11 : lbl.major ? 11.5 : 9.5}
              fontWeight={lbl.major ? 600 : 500}
              fill={lbl.major ? palette.labelMajor : palette.labelMinor}
              stroke={palette.labelHalo}
              strokeWidth="3.5"
              paintOrder="stroke"
            >
              {lbl.text}
            </text>
          ))}
        </g>

        {/* Alternative routes */}
        {altRoutes.map((route) => (
          <path
            key={route.id}
            data-map-interactive="true"
            onClick={() => onSelectRoute(route.id)}
            d={toPath(route.polyline)}
            fill="none"
            stroke={palette.routeAlt}
            strokeWidth={isNavigating ? 8 : 9}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="10 8"
            opacity={isNavigating ? 0.35 : 0.72}
            className="cursor-pointer"
          />
        ))}

        {/* Active route ribbon */}
        {activeRoute && (
          <g>
            <path
              d={toPath(activeRoute.polyline)}
              fill="none"
              stroke={palette.routeActiveEdge}
              strokeWidth={isNavigating ? 18 : 14}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={toPath(activeRoute.polyline)}
              fill="none"
              stroke={palette.routeActive}
              strokeWidth={isNavigating ? 13 : 9.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Traffic highlight segments */}
            {activeRoute.trafficSegments?.map((seg, idx) => {
              const segPts = activeRoute.polyline.slice(seg.from, seg.to + 1);
              if (segPts.length < 2) return null;
              return (
                <path
                  key={idx}
                  d={toPath(segPts)}
                  fill="none"
                  stroke={seg.level === 'slow' ? palette.routeSlow : palette.routeModerate}
                  strokeWidth={isNavigating ? 13 : 9.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })}
          </g>
        )}

        {/* POI Pins */}
        {visiblePins.map((place) => {
          const isSelected = selectedPlace?.id === place.id;
          const pinColor = isSelected ? palette.routeActive : getCategoryPinHex(place.category, isDark);
          const pinScale = isSelected ? 1.2 : 1;

          return (
            <g
              key={place.id}
              data-map-interactive="true"
              transform={`translate(${place.position.x}, ${place.position.y})`}
              onClick={() => onSelectPlace(place)}
              className="cursor-pointer"
            >
              {isSelected ? (
                <g filter="url(#pinShadow)" transform={`scale(${pinScale})`}>
                  <path
                    d="M0 -30 C -11 -30, -18 -22, -18 -13 C -18 -4, -6 4, 0 10 C 6 4, 18 -4, 18 -13 C 18 -22, 11 -30, 0 -30 Z"
                    fill={pinColor}
                    stroke="#FFFFFF"
                    strokeWidth="2.4"
                  />
                  <circle cx="0" cy="-14" r="5" fill="#FFFFFF" />
                </g>
              ) : (
                <g filter="url(#pinShadow)">
                  <circle r="11" fill={pinColor} stroke="#FFFFFF" strokeWidth="2.2" />
                  <circle r="3.4" fill="#FFFFFF" />
                </g>
              )}
              {!isNavigating && (activeCategory || isSelected) && (
                <text
                  y={isSelected ? -42 : -18}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isSelected ? 700 : 600}
                  fill={isDark ? '#EDF2F7' : '#111827'}
                  stroke={isDark ? '#12161C' : '#FFFFFF'}
                  strokeWidth="4"
                  paintOrder="stroke"
                >
                  {place.name.split(' ').slice(0, 2).join(' ')}
                </text>
              )}
            </g>
          );
        })}

        {/* Live tracked friend pin (distinct warm orange color from our blue position) */}
        {trackedFriend && trackedFriend.active && (
          <g
            data-map-interactive="true"
            transform={`translate(${trackedFriend.position.x}, ${trackedFriend.position.y})`}
            onClick={onTapFriend}
            className="cursor-pointer transition-transform duration-500 ease-out"
          >
            <circle r="26" fill={isDark ? 'rgba(251, 146, 60, 0.22)' : 'rgba(234, 88, 12, 0.16)'} />
            <g filter="url(#pinShadow)">
              <circle
                r="14"
                fill={isDark ? '#FB923C' : '#EA580C'}
                stroke="#FFFFFF"
                strokeWidth="3"
              />
              <text
                y="4.5"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={isDark ? '#1A120A' : '#FFFFFF'}
              >
                {trackedFriend.label.charAt(0).toUpperCase()}
              </text>
            </g>
            <text
              y="-22"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill={isDark ? '#FDBA74' : '#9A3412'}
              stroke={isDark ? '#12161C' : '#FFFFFF'}
              strokeWidth="4.5"
              paintOrder="stroke"
            >
              {trackedFriend.label}
            </text>
          </g>
        )}

        {/* Dashed offline off-route return guide */}
        {isNavigating && offRouteGuide && (
          <path
            d={`M ${offRouteGuide.from.x} ${offRouteGuide.from.y} L ${offRouteGuide.to.x} ${offRouteGuide.to.y}`}
            fill="none"
            stroke={isDark ? '#FBBF24' : '#B45309'}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="10 10"
          />
        )}

        {/* Driver position puck / navigation chevron */}
        <g transform={`translate(${driverPosition.x}, ${driverPosition.y})`}>
          {isNavigating ? (
            <g transform={`rotate(${driverAngle})`} filter="url(#pinShadow)">
              <circle r="22" fill={palette.driverHalo} />
              <path
                d="M 0 -17 L 13 13 L 0 7 L -13 13 Z"
                fill={palette.driverDot}
                stroke="#FFFFFF"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
            </g>
          ) : (
            <g>
              <circle r="24" fill={palette.driverHalo} />
              <circle r="9.5" fill={palette.driverDot} stroke="#FFFFFF" strokeWidth="3.2" filter="url(#pinShadow)" />
            </g>
          )}
        </g>
      </svg>

      {/* Optional Ergonomic Thumb-Zone Reach Overlay */}
      {showThumbZone && (
        <div
          className="pointer-events-none absolute inset-0 z-20"
          aria-hidden="true"
        >
          <svg viewBox="0 0 390 844" preserveAspectRatio="none" className="w-full h-full">
            {/* Hard reach zone top wash */}
            <rect x="0" y="0" width="390" height="844" fill="rgba(220, 38, 38, 0.09)" />
            {/* Stretch arc centered on dominant thumb pivot */}
            <circle
              cx={dominantHand === 'right' ? 375 : 15}
              cy={760}
              r={495}
              fill="rgba(245, 158, 11, 0.14)"
              stroke="rgba(245, 158, 11, 0.55)"
              strokeWidth="1.5"
              strokeDasharray="6 5"
            />
            {/* Natural thumb reach arc */}
            <circle
              cx={dominantHand === 'right' ? 375 : 15}
              cy={760}
              r={335}
              fill="rgba(16, 185, 129, 0.16)"
              stroke="rgba(16, 185, 129, 0.72)"
              strokeWidth="2"
            />
          </svg>
          <div className="absolute top-16 left-4 right-4 flex justify-center">
            <span className="text-[11px] font-semibold tracking-tight text-red-700 dark:text-red-300 bg-white/85 dark:bg-[#12161C]/85 px-2.5 py-1 rounded-lg">
              Area sulit dijangkau (hanya baca)
            </span>
          </div>
          <div
            className={`absolute top-[42%] ${dominantHand === 'right' ? 'left-4' : 'right-4'}`}
          >
            <span className="text-[11px] font-semibold tracking-tight text-amber-700 dark:text-amber-300 bg-white/85 dark:bg-[#12161C]/85 px-2.5 py-1 rounded-lg">
              Area jangkauan renggang
            </span>
          </div>
          <div
            className={`absolute bottom-[30%] ${dominantHand === 'right' ? 'right-4' : 'left-4'}`}
          >
            <span className="text-[11px] font-semibold tracking-tight text-emerald-700 dark:text-emerald-300 bg-white/85 dark:bg-[#12161C]/85 px-2.5 py-1 rounded-lg">
              Zona nyaman jempol ({dominantHand === 'right' ? 'kanan' : 'kiri'})
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
