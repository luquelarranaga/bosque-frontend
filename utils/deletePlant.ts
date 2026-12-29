import { api } from "@/utils/api";

export const deletePlant = async (plantId: number) => {
  try {
    await api.delete(`/plants/${plantId}`);
  } catch (error) {
    console.error("Submission failed:", error);
    throw error;
  }
};
