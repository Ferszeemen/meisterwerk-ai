"use client";

import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

const MIN_ZOOM = 1;
const MAX_ZOOM = 6;
const ZOOM_STEP = 0.5;

type Position = {
  x: number;
  y: number;
};

type Props = {
  photoCount: number;
};

export function usePhotoViewer({ photoCount }: Props) {
  const [selectedIndex, setSelectedIndex] =
    useState<number | null>(null);
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [position, setPosition] = useState<Position>({
    x: 0,
    y: 0,
  });
  const [dragging, setDragging] = useState(false);

  const viewerRef = useRef<HTMLDivElement>(null);

  const dragStart = useRef({
    pointerX: 0,
    pointerY: 0,
    imageX: 0,
    imageY: 0,
  });

  const isOpen = selectedIndex !== null;

  const resetView = useCallback(() => {
    setZoom(MIN_ZOOM);
    setPosition({ x: 0, y: 0 });
    setDragging(false);
  }, []);

  const close = useCallback(() => {
    setSelectedIndex(null);
    resetView();
  }, [resetView]);

  const previous = useCallback(() => {
    if (photoCount <= 1) return;

    resetView();
    setSelectedIndex((current) => {
      if (current === null) return null;
      return current === 0 ? photoCount - 1 : current - 1;
    });
  }, [photoCount, resetView]);

  const next = useCallback(() => {
    if (photoCount <= 1) return;

    resetView();
    setSelectedIndex((current) => {
      if (current === null) return null;
      return current === photoCount - 1 ? 0 : current + 1;
    });
  }, [photoCount, resetView]);

  const zoomIn = useCallback(() => {
    setZoom((current) =>
      Math.min(MAX_ZOOM, current + ZOOM_STEP)
    );
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((current) => {
      const nextZoom = Math.max(
        MIN_ZOOM,
        current - ZOOM_STEP
      );

      if (nextZoom === MIN_ZOOM) {
        setPosition({ x: 0, y: 0 });
      }

      return nextZoom;
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
      } else if (event.key === "ArrowLeft") {
        previous();
      } else if (event.key === "ArrowRight") {
        next();
      } else if (event.key === "+" || event.key === "=") {
        zoomIn();
      } else if (event.key === "-") {
        zoomOut();
      } else if (event.key === "0") {
        resetView();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    isOpen,
    close,
    previous,
    next,
    zoomIn,
    zoomOut,
    resetView,
  ]);

  useEffect(() => {
    if (!isOpen) return;

    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = oldOverflow;
    };
  }, [isOpen]);

 useEffect(() => {
  if (!isOpen) return;

  const element = viewerRef.current;
  if (!element) return;

  function handleWheel(event: WheelEvent) {
    if (event.cancelable) {
      event.preventDefault();
    }

    const rect = viewerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mouseX =
      event.clientX - rect.left - rect.width / 2;
    const mouseY =
      event.clientY - rect.top - rect.height / 2;
    const direction = event.deltaY < 0 ? 1 : -1;

    const nextZoom = Math.min(
      MAX_ZOOM,
      Math.max(
        MIN_ZOOM,
        zoom + direction * ZOOM_STEP
      )
    );

    if (nextZoom === zoom) return;

    if (nextZoom === MIN_ZOOM) {
      setZoom(MIN_ZOOM);
      setPosition({ x: 0, y: 0 });
      return;
    }

    const ratio = nextZoom / zoom;

    setPosition((current) => ({
      x: mouseX - (mouseX - current.x) * ratio,
      y: mouseY - (mouseY - current.y) * ratio,
    }));

    setZoom(nextZoom);
  }

  element.addEventListener("wheel", handleWheel, {
    passive: false,
  });

  return () => {
    element.removeEventListener("wheel", handleWheel);
  };
}, [isOpen, zoom]);

  function openPhoto(index: number) {
    resetView();
    setSelectedIndex(index);
  }

  function handlePointerDown(
    event: ReactPointerEvent<HTMLDivElement>
  ) {
    if (zoom <= MIN_ZOOM) return;

    if (
      event.pointerType === "mouse" &&
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    dragStart.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      imageX: position.x,
      imageY: position.y,
    };

    setDragging(true);
  }

  function handlePointerMove(
    event: ReactPointerEvent<HTMLDivElement>
  ) {
    if (!dragging || zoom <= MIN_ZOOM) return;

    event.preventDefault();

    setPosition({
      x:
        dragStart.current.imageX +
        event.clientX -
        dragStart.current.pointerX,
      y:
        dragStart.current.imageY +
        event.clientY -
        dragStart.current.pointerY,
    });
  }

  function handlePointerEnd(
    event: ReactPointerEvent<HTMLDivElement>
  ) {
    if (!dragging) return;

    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {

    }

    setDragging(false);
  }

  return {
    selectedIndex,
    zoom,
    position,
    dragging,
    minZoom: MIN_ZOOM,
    maxZoom: MAX_ZOOM,
    viewerRef,
    openPhoto,
    close,
    previous,
    next,
    zoomIn,
    zoomOut,
    resetView,
    handlePointerDown,
    handlePointerMove,
    handlePointerEnd,
  };
}