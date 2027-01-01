import { api } from "@/utils/api";
import type { PlantType } from "@/utils/plantType";
import axios from "axios";
import { Platform } from "react-native";

interface PlantPayload {
  species: string;
  plant_type: PlantType;
  latitude: number;
  longitude: number;
  body: string;
  images: string[];
}

export const postPlant = async (data: PlantPayload) => {
  try {
    const uploadPromises = data.images.map(async (imageUri) => {
      const formData = new FormData();
      if (Platform.OS === "web") {
        // Browsers need the actual file, not just its address.
        const photo = await fetch(imageUri);
        formData.append("file", await photo.blob());
      } else {
        formData.append("file", {
          uri: imageUri,
          type: "image/jpeg",
          name: `upload_${Date.now()}.jpg`,
        } as any);
      }

      formData.append("upload_preset", "bosque_preset");

      const res = await axios.post(
        "https://api.cloudinary.com/v1_1/dr5p8ebcv/upload",
        formData,
        // On web, the browser sets this header itself.
        Platform.OS === "web"
          ? undefined
          : { headers: { "Content-Type": "multipart/form-data" } },
      );
      return res.data.secure_url;
    });

    const uploadedUrls = await Promise.all(uploadPromises);

    const finalPayload = {
      species: data.species,
      plant_type: data.plant_type,
      latitude: data.latitude,
      longitude: data.longitude,
      body: data.body,
      img_url: uploadedUrls,
      created_at: new Date(),
      log_date: new Date(),
      image_date: new Date(),
    };

    const response = await api.post("/plants/", finalPayload);
    return response.data;
  } catch (error) {
    console.error("Submission failed:", error);
    throw error;
  }
};
