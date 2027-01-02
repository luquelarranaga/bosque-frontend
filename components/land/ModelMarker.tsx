import {
  FlatSpinningMarker,
  SpinningMarkerProps,
} from "@/components/FlatSpinningMarker";
import React, { useEffect, useRef, useState } from "react";
import { spinModel } from "./modelSpinner";
import { useSpeciesModel } from "./speciesModels";

interface ModelMarkerProps extends SpinningMarkerProps {
  /** Shown while the model loads. */
  picture: React.ReactNode;
}

/** The 3D model of a species, slowly turning. */
export default function ModelMarker({
  species,
  size,
  picture,
}: ModelMarkerProps) {
  const model = useSpeciesModel(species);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [canDraw, setCanDraw] = useState(true);

  useEffect(() => {
    if (!model || !canvas.current) return;
    try {
      return spinModel(canvas.current, model.geometry, size);
    } catch (error) {
      // Some browsers have 3D turned off.
      console.error("Could not draw a plant model:", error);
      setCanDraw(false);
    }
  }, [model, size]);

  if (model === undefined) return picture;
  if (model === null || !canDraw) {
    return <FlatSpinningMarker species={species} size={size} />;
  }
  return <canvas ref={canvas} style={{ width: size, height: size }} />;
}
