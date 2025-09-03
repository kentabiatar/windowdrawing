import type { Shape } from "../types/shape";

interface Handle {
  shapeId: string;
  handleId: string;
}

interface Pos {
  x: number;
  y: number;
}

/**
 * Utility function to split shape vertically or horizontally
 */

export function splitShape(shape: Shape, direction: "vertical" | "horizontal", ratio: number): Shape {
  if (direction === "vertical") {
    const width1 = shape.width * ratio;
    const width2 = shape.width - width1;
    return {
      ...shape,
      type: "pen",
      children: [
        { ...shape, id: shape.id + "-left", width: width1 },
        { ...shape, id: shape.id + "-right", x: shape.x + width1, width: width2 }
      ]
    };
  } else {
    const height1 = shape.height * ratio;
    const height2 = shape.height - height1;
    return {
      ...shape,
      type: "pen",
      children: [
        { ...shape, id: shape.id + "-top", height: height1 },
        { ...shape, id: shape.id + "-bottom", y: shape.y + height1, height: height2 }
      ]
    };
  }
}


/**
 * Utility to update a shape inside an array of shapes by its id.
 * Accepts an updater function that returns the new shape.
 */
export function updateShapeById(
    shapes: Shape[],
    id: string,
    updater: (shape: Shape) => Shape): Shape[] {
        return shapes.map((shape) =>
            shape.id === id ? updater(shape) : shape
        );
}

/**
 * Resize a shape by dragging one of its handles.
 * Supports corners and edge handles, allows negative sizes.
 */
export function resizeShape(
  shape: Shape,
  activeHandle: Handle,
  pos: Pos
): Shape {
  let { x, y, width, height } = shape;

  // Normalize bounds (independent of sign)
  let left = Math.min(x, x + width);
  let right = Math.max(x, x + width);
  let top = Math.min(y, y + height);
  let bottom = Math.max(y, y + height);

  // Move bounds depending on handle
  switch (activeHandle.handleId) {
    case "tl":
      left = pos.x;
      top = pos.y;
      break;
    case "tr":
      right = pos.x;
      top = pos.y;
      break;
    case "bl":
      left = pos.x;
      bottom = pos.y;
      break;
    case "br":
      right = pos.x;
      bottom = pos.y;
      break;
    case "tm":
      top = pos.y;
      break;
    case "bm":
      bottom = pos.y;
      break;
    case "ml":
      left = pos.x;
      break;
    case "mr":
      right = pos.x;
      break;
  }

  // Rebuild x,y,width,height (can be negative)
  return {
    ...shape,
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
  };
}
