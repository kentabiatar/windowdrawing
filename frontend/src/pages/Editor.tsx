import { useState } from "react";
import DrawingCanvas from "../components/Canvas/DrawingCanvas";

export default function Editor() {
  const [drawingMode, setDrawingMode] = useState<"window" | null>(null);

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      <div className="p-3 bg-blue-600 text-white text-center font-bold">
        Window & Door Designer
      </div>

      <div className="flex-1">
        <DrawingCanvas
          drawingMode={drawingMode}
          onFinishDrawing={() => setDrawingMode(null)}
        />
      </div>

      {/* Bottom toolbar */}
      <div className="flex justify-around p-3 bg-white shadow-md">
        <button
          className={`px-4 py-2 rounded-lg ${
            drawingMode === "window" ? "bg-sky-700" : "bg-sky-500"
          } text-white`}
          onClick={() => setDrawingMode("window")}
        >
          🪟 Window
        </button>
    
      </div>
    </div>
  );
}
