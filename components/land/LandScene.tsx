import type { MapPlant } from "@/components/PlantMapModal";
import { useTheme } from "@/hooks/use-theme";
import { api } from "@/utils/api";
import {
  groundHeight,
  isInsideBoundary,
  LandPoint,
  placeOnLand,
  toCoordinates,
  toLand,
} from "@/utils/land";
import type { PlantSpecies } from "@/utils/plantMarker";
import type { PlantType } from "@/utils/plantType";
import { useIsFocused } from "@react-navigation/native";
import { Canvas, ThreeEvent, useFrame } from "@react-three/fiber";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import * as THREE from "three";
import { AerialCamera, Atmosphere } from "./Atmosphere";
import { ControlsHelp, ControlsMode, LandMode } from "./ControlsHelp";
import { Fence } from "./Fence";
import { MovePlantCard } from "./MovePlantCard";
import { canPlantAt, spotInFront } from "./movement";
import { NewPlantCard } from "./NewPlantCard";
import { PlantInfoCard } from "./PlantInfoCard";
import { LandPlant, plantHeight, Plants } from "./Plants";
import { Building, Grass, Pond, WildTrees } from "./Scenery";
import { Terrain } from "./Terrain";
import { isTyping } from "./useHeldKeys";
import { Walker, WalkerSpot } from "./Walker";
import { ZoomButtons } from "./ZoomButtons";

const labelPosition = new THREE.Vector3();

/** Stands for the plant being added, which has no id of its own yet. */
const NEW_PLANT = -1;
const NO_PLANTS: LandPlant[] = [];

/** A plant being added or moved, and the spot chosen for it so far. */
interface Draft {
  plantId: number;
  position: LandPoint | null;
}

/** Keeps the name label above a plant while the camera moves. */
function LabelTracker({
  plant,
  label,
}: {
  plant: LandPlant | null;
  label: React.RefObject<HTMLDivElement | null>;
}) {
  useFrame(({ camera, size }) => {
    if (!label.current) return;
    if (!plant) {
      label.current.style.opacity = "0";
      return;
    }
    const { x, z } = plant.position;
    labelPosition.set(x, groundHeight(x, z) + plantHeight(plant) + 0.35, z);
    labelPosition.project(camera);
    const left = ((labelPosition.x + 1) / 2) * size.width;
    const top = ((1 - labelPosition.y) / 2) * size.height;
    label.current.style.opacity = labelPosition.z < 1 ? "1" : "0";
    label.current.style.transform = `translate(${left}px, ${top}px) translate(-50%, -160%)`;
  });
  return null;
}

/** The land in 3D: seen from above, or walked around with a character. */
export default function LandScene() {
  const { palette } = useTheme();
  const isFocused = useIsFocused();

  const [plants, setPlants] = useState<LandPlant[]>([]);
  const [missing, setMissing] = useState<string[]>([]);
  const [loadFailed, setLoadFailed] = useState(false);
  const [mode, setMode] = useState<LandMode>("aerial");
  const [start, setStart] = useState<LandPoint | null>(null);
  const [pointedAt, setPointedAt] = useState<LandPlant | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [hint, setHint] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [newSpecies, setNewSpecies] = useState<PlantSpecies | null>(null);
  const label = useRef<HTMLDivElement>(null);
  const walkerSpot = useRef<WalkerSpot | null>(null);

  // Also runs when coming back, so new plants show up straight away.
  useEffect(() => {
    if (!isFocused) return;
    let isCurrent = true;
    api
      .get<{ plants: MapPlant[] }>("/plants")
      .then(({ data }) => {
        if (!isCurrent) return;
        const onLand: LandPlant[] = [];
        const elsewhere: string[] = [];
        data.plants.forEach((plant) => {
          const position = placeOnLand(toLand(plant.latitude, plant.longitude));
          if (position) onLand.push({ ...plant, position });
          else elsewhere.push(plant.species);
        });
        setPlants(onLand);
        setMissing(elsewhere);
        setLoadFailed(false);
      })
      .catch(() => isCurrent && setLoadFailed(true));
    return () => {
      isCurrent = false;
    };
  }, [isFocused]);

  // The plants as drawn, with the one being added or moved in its new spot.
  const shownPlants = useMemo(() => {
    if (!draft?.position) return plants;
    const { plantId, position } = draft;
    if (plantId !== NEW_PLANT) {
      return plants.map((plant) =>
        plant.plant_id === plantId ? { ...plant, position } : plant,
      );
    }
    const newPlant: LandPlant = {
      plant_id: NEW_PLANT,
      created_at: "",
      species: newSpecies?.name ?? "",
      ...toCoordinates(position),
      plant_type: newSpecies?.type ?? "shrub",
      position,
    };
    return [...plants, newPlant];
  }, [plants, draft, newSpecies]);

  const positions = useMemo(
    () => shownPlants.map((plant) => plant.position),
    [shownPlants],
  );
  const moving = plants.find((plant) => plant.plant_id === draft?.plantId);
  const selected = plants.find((plant) => plant.plant_id === selectedId);
  const isWalking = mode === "walking";

  const goToAerial = useCallback(() => {
    setMode("aerial");
    setPointedAt(null);
    setHint("");
  }, []);

  const startDraft = useCallback(
    (plantId: number, position: LandPoint | null) => {
      setDraft({ plantId, position });
      setPointedAt(null);
      setHint("");
    },
    [],
  );

  const cancelDraft = useCallback(() => {
    setDraft(null);
    setHint("");
  }, []);

  useEffect(() => {
    if (!isFocused) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event) || event.metaKey || event.ctrlKey) return;
      if (event.code === "KeyP" && isWalking && walkerSpot.current) {
        const position = spotInFront(walkerSpot.current);
        if (!draft) setSelectedId(null);
        startDraft(draft?.plantId ?? NEW_PLANT, position);
      } else if (event.code === "KeyE" && isWalking && pointedAt) {
        setSelectedId(pointedAt.plant_id);
      } else if (event.code === "Escape") {
        if (draft) cancelDraft();
        else if (selectedId !== null) setSelectedId(null);
        else goToAerial();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    isFocused,
    isWalking,
    pointedAt,
    selectedId,
    draft,
    startDraft,
    cancelDraft,
    goToAerial,
  ]);

  const handleDrop = (event: ThreeEvent<MouseEvent>) => {
    if (event.delta > 5) return;
    const point = { x: event.point.x, z: event.point.z };
    if (!isInsideBoundary(point)) {
      setHint("Elige un sitio dentro de la valla.");
      return;
    }
    setHint("");
    setSelectedId(null);
    setPointedAt(null);
    setStart(point);
    setMode("walking");
  };

  const handleChooseSpot = (event: ThreeEvent<MouseEvent>) => {
    if (event.delta > 5 || !draft) return;
    const point = { x: event.point.x, z: event.point.z };
    if (!canPlantAt(point)) {
      setHint(
        isInsideBoundary(point)
          ? "Ahí está la casa. Elige otro sitio."
          : "Elige un sitio dentro de la valla.",
      );
      return;
    }
    setHint("");
    setDraft({ ...draft, position: point });
  };

  /** Shows a plant that has just been added or moved, as it was saved. */
  const handleSaved = (saved: MapPlant) => {
    const position = toLand(saved.latitude, saved.longitude);
    setPlants((current) => [
      ...current.filter((plant) => plant.plant_id !== saved.plant_id),
      { ...saved, position },
    ]);
    cancelDraft();
    setSelectedId(saved.plant_id);
  };

  const handleTypeChange = (plantId: number, type: PlantType) =>
    setPlants((current) =>
      current.map((plant) =>
        plant.plant_id === plantId ? { ...plant, plant_type: type } : plant,
      ),
    );

  const button = [
    styles.button,
    { backgroundColor: palette.button, color: palette.text },
  ];

  const isChoosing = draft !== null && !isWalking;
  let onGroundClick;
  if (mode === "placing") onGroundClick = handleDrop;
  else if (isChoosing) onGroundClick = handleChooseSpot;

  let controls: ControlsMode = mode;
  if (draft) controls = isWalking ? "carrying" : "choosing";

  return (
    <View style={styles.container}>
      <Canvas
        flat
        shadows
        dpr={[1, 1.75]}
        camera={{ fov: 45, near: 0.2, far: 1200 }}
        frameloop={isFocused ? "always" : "never"}
        style={{ cursor: onGroundClick ? "crosshair" : "grab" }}
        fallback={<Text>Tu navegador no puede mostrar el terreno en 3D.</Text>}
      >
        <Atmosphere isWalking={isWalking} />
        <Terrain onClick={onGroundClick} />
        <Fence />
        <WildTrees plants={positions} />
        <Grass />
        <Building />
        <Pond />
        <Plants
          plants={shownPlants}
          highlightedId={draft?.plantId ?? pointedAt?.plant_id ?? selectedId}
          isClickable={mode !== "placing" && !draft}
          pinsOnTop={!isWalking}
          onSelect={(plant) => setSelectedId(plant.plant_id)}
          onHover={(plant) => !isWalking && setPointedAt(plant)}
        />
        <LabelTracker plant={pointedAt} label={label} />
        {isWalking && start ? (
          <Walker
            start={start}
            plants={draft ? NO_PLANTS : plants}
            isActive={isFocused}
            onNearby={setPointedAt}
            spot={walkerSpot}
          />
        ) : (
          <AerialCamera isActive={isFocused} />
        )}
      </Canvas>

      <div ref={label} style={labelStyle}>
        {pointedAt?.species}
        {isWalking && <span style={{ opacity: 0.75 }}> · E</span>}
      </div>

      <View style={[styles.panel, { backgroundColor: palette.modal }]}>
        {draft ? (
          <Pressable accessibilityRole="button" onPress={cancelDraft}>
            <Text style={button}>cancelar</Text>
          </Pressable>
        ) : mode === "aerial" ? (
          <View style={styles.buttons}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setMode("placing");
                setPointedAt(null);
                setSelectedId(null);
              }}
            >
              <Text style={button}>soltar persona</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setSelectedId(null);
                startDraft(NEW_PLANT, null);
              }}
            >
              <Text style={button}>añadir planta</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable accessibilityRole="button" onPress={goToAerial}>
            <Text style={button}>
              {isWalking ? "vista aérea" : "cancelar"}
            </Text>
          </Pressable>
        )}
        {draft?.plantId === NEW_PLANT && !draft.position && (
          <Text style={[styles.hint, { color: palette.text }]}>
            Haz clic donde quieras poner la planta.
          </Text>
        )}
        {hint !== "" && (
          <Text style={[styles.hint, styles.strong, { color: palette.text }]}>
            {hint}
          </Text>
        )}
        {loadFailed && (
          <Text style={[styles.hint, styles.strong, { color: palette.text }]}>
            No se pudieron cargar las plantas.
          </Text>
        )}
        {missing.length > 0 && (
          <Text style={[styles.hint, { color: palette.text }]}>
            Fuera del terreno: {missing.slice(0, 5).join(", ")}
            {missing.length > 5 && ` y ${missing.length - 5} más`}
          </Text>
        )}
        <Text style={[styles.credit, { color: palette.text }]}>
          Datos del terreno: © Instituto Geográfico Nacional
        </Text>
      </View>

      <ControlsHelp mode={controls} />
      <ZoomButtons />

      {draft?.plantId === NEW_PLANT && draft.position && (
        <NewPlantCard
          position={draft.position}
          onSpeciesChange={setNewSpecies}
          onSaved={handleSaved}
          onClose={cancelDraft}
        />
      )}

      {moving && (
        <MovePlantCard
          plant={moving}
          position={draft?.position ?? null}
          isWalking={isWalking}
          onSaved={handleSaved}
          onCancel={cancelDraft}
        />
      )}

      {selected && !draft && (
        <PlantInfoCard
          key={selected.plant_id}
          plant={selected}
          onClose={() => setSelectedId(null)}
          onTypeChange={handleTypeChange}
          onMove={() => startDraft(selected.plant_id, null)}
        />
      )}
    </View>
  );
}

const labelStyle: React.CSSProperties = {
  position: "absolute",
  top: 0,
  left: 0,
  opacity: 0,
  pointerEvents: "none",
  padding: "4px 10px",
  borderRadius: 12,
  backgroundColor: "#213221e0",
  color: "#f3ffef",
  fontFamily: "Inter, sans-serif",
  fontSize: 14,
  whiteSpace: "nowrap",
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: "hidden",
  },
  panel: {
    position: "absolute",
    top: 20,
    left: 20,
    maxWidth: 270,
    borderRadius: 8,
    padding: 12,
    gap: 8,
    alignItems: "flex-start",
  },
  buttons: {
    flexDirection: "row",
    gap: 8,
  },
  button: {
    fontSize: 15,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  hint: {
    fontSize: 13,
    lineHeight: 18,
  },
  strong: {
    fontWeight: "bold",
  },
  credit: {
    fontSize: 10,
    opacity: 0.6,
  },
});
