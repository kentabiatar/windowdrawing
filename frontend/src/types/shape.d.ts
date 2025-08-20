export type ShapeType = "window" | null;

export interface Shape {
  id: string;
  type: ShapeType;
  x: number;   // top-left x
  y: number;   // top-left y
  width: number;
  height: number;
}
