"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { RotateCcw, Truck } from "lucide-react";

const MAP_URL = "/svg/bangladesh.svg";
const DELIVERY_DURATION_MS = 6000;

type MapRegion = {
  path: string;
  name: string;
  division: string;
};

type Point = {
  x: number;
  y: number;
};

export default function BdMap() {
  const mapRef = useRef<SVGSVGElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const parcelRef = useRef<SVGGElement>(null);
  const [regions, setRegions] = useState<MapRegion[]>([]);
  const [viewBox, setViewBox] = useState("0 0 428 604");
  const [centers, setCenters] = useState<Point[]>([]);
  const [pickup, setPickup] = useState<number | null>(null);
  const [destination, setDestination] = useState<number | null>(null);
  const [isSampleRoute, setIsSampleRoute] = useState(true);
  const [routeVersion, setRouteVersion] = useState(0);
  const [deliveryNotice, setDeliveryNotice] = useState<string | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadMap() {
      try {
        const response = await fetch(MAP_URL, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Map request failed with status ${response.status}.`);
        }

        const svgText = await response.text();
        const document = new DOMParser().parseFromString(svgText, "image/svg+xml");
        if (document.querySelector("parsererror")) {
          throw new Error("The Bangladesh map file contains invalid SVG.");
        }

        const svg = document.documentElement;
        const mapViewBox = svg.getAttribute("viewBox");
        const paths = Array.from(svg.querySelectorAll("path"))
          .map((path, index) => {
            const d = path.getAttribute("d");
            if (!d) return null;
            return {
              path: d,
              name: path.getAttribute("data-name") ?? `District ${index + 1}`,
              division: path.getAttribute("data-division") ?? "",
            };
          })
          .filter((region): region is MapRegion => region !== null);
        if (paths.length === 0) {
          throw new Error("The Bangladesh map file contains no districts.");
        }

        if (mapViewBox) setViewBox(mapViewBox);
        setRegions(paths);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Unable to load the Bangladesh delivery map.", error);
        setMapError("The map could not be loaded. Please refresh and try again.");
      }
    }

    void loadMap();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (regions.length === 0) return;

    const paths = mapRef.current?.querySelectorAll<SVGPathElement>("[data-area-index]");
    if (!paths?.length) return;

    const areaCenters = Array.from(paths, (path) => {
      const bounds = path.getBBox();
      return {
        x: bounds.x + bounds.width / 2,
        y: bounds.y + bounds.height / 2,
      };
    });
    setCenters(areaCenters);

    const leftmostArea = areaCenters.reduce(
      (leftmost, point, index) => (point.x < areaCenters[leftmost].x ? index : leftmost),
      0,
    );
    const rightmostArea = areaCenters.reduce(
      (rightmost, point, index) => (point.x > areaCenters[rightmost].x ? index : rightmost),
      0,
    );

    setPickup(leftmostArea);
    setDestination(rightmostArea);
  }, [regions.length]);

  useEffect(() => {
    if (!deliveryNotice) return;
    const timeoutId = window.setTimeout(() => setDeliveryNotice(null), 1200);
    return () => window.clearTimeout(timeoutId);
  }, [deliveryNotice]);

  function selectArea(index: number) {
    if (isSampleRoute || destination !== null) {
      setPickup(index);
      setDestination(null);
      setIsSampleRoute(false);
      return;
    }

    if (pickup === null) {
      setPickup(index);
      return;
    }

    if (index !== pickup) {
      setDestination(index);
      setRouteVersion((version) => version + 1);
    }
  }

  function handleAreaKeyDown(event: KeyboardEvent<SVGPathElement>, index: number) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectArea(index);
    }
  }

  function startNextRoute() {
    if (destination === null || regions.length < 2) return;
    const nextDestination = (destination + 7) % regions.length;
    setPickup(destination);
    setDestination(nextDestination === destination ? (nextDestination + 1) % regions.length : nextDestination);
    setIsSampleRoute(false);
    setRouteVersion((version) => version + 1);
  }

  const routeStart = pickup === null ? null : centers[pickup];
  const routeEnd = destination === null ? null : centers[destination];
  const routePath =
    routeStart && routeEnd
      ? `M ${routeStart.x} ${routeStart.y} Q ${(routeStart.x + routeEnd.x) / 2} ${(routeStart.y + routeEnd.y) / 2 - 60} ${routeEnd.x} ${routeEnd.y}`
      : null;

  useEffect(() => {
    const route = routeRef.current;
    const parcel = parcelRef.current;
    if (!routePath || !route || !parcel || pickup === null || destination === null) return;

    const activeRoute = route;
    const activeParcel = parcel;
    const destinationIndex = destination;
    const length = activeRoute.getTotalLength();
    if (length <= 0) return;

    let frameId = 0;
    const startedAt = performance.now();

    function animate(now: number) {
      const progress = Math.min((now - startedAt) / DELIVERY_DURATION_MS, 1);
      const point = activeRoute.getPointAtLength(length * progress);
      activeParcel.setAttribute("transform", `translate(${point.x} ${point.y})`);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(animate);
        return;
      }

      const deliveredTo = regions[destinationIndex].name;
      const nextDestination = (destinationIndex + 7) % regions.length;
      setDeliveryNotice(`Delivered to ${deliveredTo}`);
      setPickup(destinationIndex);
      setDestination(
        nextDestination === destinationIndex
          ? (nextDestination + 1) % regions.length
          : nextDestination,
      );
      setIsSampleRoute(false);
      setRouteVersion((version) => version + 1);
    }

    frameId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frameId);
  }, [destination, pickup, regions, routePath, routeVersion]);

  const routeMessage = deliveryNotice
    ? `${deliveryNotice}. Next parcel is on its way.`
    : pickup === null
      ? "Select a pickup district on the map."
      : destination === null
        ? `Pickup set to ${regions[pickup]?.name}. Now choose a delivery district.`
        : `${isSampleRoute ? "Sample parcel" : "Parcel route"}: ${regions[pickup]?.name} to ${regions[destination]?.name}.`;

  return (
    <section
      aria-labelledby="parcel-route-title"
      className="flex aspect-square w-full max-w-none flex-col rounded-2xl border border-slate-100 bg-white p-3 shadow-lg sm:p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <p className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.12em] text-teal-700 sm:text-xs">
            {isSampleRoute ? "Sample shipment" : "Shipment planner"}
          </p>
          <h3 id="parcel-route-title" className="truncate text-sm font-bold text-slate-900 sm:text-base">
            Parcel route preview
          </h3>
        </div>
        <Truck className="size-5 shrink-0 text-teal-700" aria-hidden="true" />
      </div>

      <p className="mt-1 min-h-8 text-xs leading-4 text-slate-500 sm:text-sm" aria-live="polite">
        {routeMessage}
      </p>

      <div className="my-1 flex min-h-0 flex-1 items-center justify-center">
        {mapError ? (
          <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
            {mapError}
          </p>
        ) : (
          <svg
            ref={mapRef}
            viewBox={viewBox}
            role="group"
            aria-label="Select pickup and delivery districts on the Bangladesh map"
            className="block h-full w-full"
          >
          {regions.map((region, index) => {
            const isPickup = pickup === index;
            const isDestination = destination === index;
            const selected = isPickup || isDestination;

            return (
              <path
                key={index}
                data-area-index={index}
                d={region.path}
                role="button"
                aria-pressed={selected}
                aria-label={`${region.name}${region.division ? `, ${region.division} Division` : ""}${isPickup ? ", pickup" : ""}${isDestination ? ", delivery destination" : ""}`}
                tabIndex={0}
                onClick={() => selectArea(index)}
                onKeyDown={(event) => handleAreaKeyDown(event, index)}
                className="cursor-pointer transition-colors hover:opacity-80 focus:outline-2 focus:outline-offset-2 focus:outline-teal-700"
                fill={isPickup ? "#0f766e" : isDestination ? "#f59e0b" : "#e2e8f0"}
                stroke="#ffffff"
                strokeWidth="1.25"
              />
            );
          })}

          {routePath && (
            <>
              <path
                ref={routeRef}
                id="parcel-delivery-route"
                d={routePath}
                fill="none"
                stroke="#0f766e"
                strokeWidth="7"
                strokeDasharray="12 12"
                strokeLinecap="round"
                opacity="0.85"
                pointerEvents="none"
              />
              <circle
                cx={routeStart?.x}
                cy={routeStart?.y}
                r="12"
                fill="#0f766e"
                stroke="white"
                strokeWidth="4"
                pointerEvents="none"
              />
              <circle
                cx={routeEnd?.x}
                cy={routeEnd?.y}
                r="12"
                fill="#f59e0b"
                stroke="white"
                strokeWidth="4"
                pointerEvents="none"
              />
              <g
                key={routeVersion}
                ref={parcelRef}
                aria-hidden="true"
                pointerEvents="none"
              >
                <circle r="19" fill="#0f766e" stroke="#ffffff" strokeWidth="4" />
                <path
                  d="M-10 -7h20v15h-20z M0 -7v15 M-10 -1h20"
                  fill="#fbbf24"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </g>
            </>
          )}
          </svg>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2">
        <div className="flex items-center gap-2 text-[10px] font-medium text-slate-600 sm:gap-4 sm:text-xs">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-teal-700" />
            Pickup district
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-amber-500" />
            Delivery district
          </span>
        </div>
        <button
          type="button"
          onClick={startNextRoute}
          disabled={destination === null || regions.length < 2}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40 sm:gap-1.5 sm:px-2 sm:text-xs"
        >
          <RotateCcw className="size-3 sm:size-3.5" />
          Skip delivery
        </button>
      </div>
    </section>
  );
}
