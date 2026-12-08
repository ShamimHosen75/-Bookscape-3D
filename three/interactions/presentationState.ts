/**
 * Mutable state for the hero book presentation, written by pointer gestures
 * and read every frame by the gallery. Kept outside React for zero re-renders.
 */
export const presentationState = {
  /** True while the visitor is rotating the selected book. */
  pointerOnBook: false,
  dragging: false,
  yaw: 0,
  pitch: 0,
  lastInteraction: 0,
};

export const resetPresentation = () => {
  presentationState.yaw = 0;
  presentationState.pitch = 0;
  presentationState.dragging = false;
  presentationState.pointerOnBook = false;
};
