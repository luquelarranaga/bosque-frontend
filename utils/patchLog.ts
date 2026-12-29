import { api } from "@/utils/api";

interface PlantLog {
  log_id: number;
  plant_id: number;
  log_date: string;
  body: string;
}

export default async function patchLog(
  log: PlantLog,
  body: string,
  logs: PlantLog[],
): Promise<PlantLog[]> {
  const result = await api.patch<{ log: PlantLog }>(
    `/logs/${log.log_id}`,
    { body: body },
  );

  const { log: updatedLog } = result.data;

  const updatedLogs: PlantLog[] = logs.map((currentLog) => {
    return currentLog.log_id === updatedLog.log_id ? updatedLog : currentLog;
  });

  return updatedLogs;
}
