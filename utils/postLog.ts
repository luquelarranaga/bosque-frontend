import { api } from "@/utils/api";

export default async function postLog(plantId: number, body: string) {
  const result = await api.post(`/plants/${plantId}/logs`, {
    plant_id: plantId,
    log_date: new Date(),
    body: body,
  });

  const { log } = result.data;

  return log;
}
