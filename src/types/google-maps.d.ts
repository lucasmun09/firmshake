/** Minimal Maps typings — full @types/google.maps is optional. */
declare namespace google.maps {
  class Map {
    constructor(el: HTMLElement, opts?: Record<string, unknown>);
    setCenter(latLng: { lat: number; lng: number }): void;
    getZoom(): number | undefined;
    setZoom(zoom: number): void;
    getBounds(): LatLngBounds | undefined;
    fitBounds(bounds: LatLngBounds, padding?: number | Record<string, number>): void;
    panTo(latLng: { lat: number; lng: number }): void;
    panBy(x: number, y: number): void;
    addListener(eventName: string, handler: (...args: unknown[]) => void): MapsEventListener;
  }

  class Marker {
    constructor(opts?: Record<string, unknown>);
    setMap(map: Map | null): void;
    setPosition(latLng: { lat: number; lng: number }): void;
    setOpacity(opacity: number): void;
    setClickable(clickable: boolean): void;
    addListener(eventName: string, handler: (...args: unknown[]) => void): MapsEventListener;
  }

  class Circle {
    constructor(opts?: Record<string, unknown>);
    setMap(map: Map | null): void;
    setCenter(latLng: { lat: number; lng: number }): void;
    setRadius(radius: number): void;
    getBounds(): LatLngBounds | null;
  }

  class LatLngBounds {
    constructor(
      sw?: { lat: number; lng: number },
      ne?: { lat: number; lng: number },
    );
    extend(latLng: { lat: number; lng: number }): void;
    getNorthEast(): { lat: () => number; lng: () => number };
    getSouthWest(): { lat: () => number; lng: () => number };
  }

  interface MapsEventListener {
    remove(): void;
  }

  namespace event {
    function trigger(instance: Map | null, eventName: string): void;
    function addListener(
      instance: unknown,
      eventName: string,
      handler: (...args: unknown[]) => void,
    ): MapsEventListener;
    function removeListener(listener: MapsEventListener): void;
  }

  interface MapsLibrary {
    Map: typeof Map;
  }

  function importLibrary(name: 'maps'): Promise<MapsLibrary>;
  function importLibrary(name: string): Promise<unknown>;
}

declare const google: {
  maps: typeof google.maps;
};
