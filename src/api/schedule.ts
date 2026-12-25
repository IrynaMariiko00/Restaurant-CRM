import type {
  WorkingDayListResponse,
  WorkingDayRequest,
  WorkingDayResponse,
} from "@/types/schedule";
import { api } from "./api";

export const scheduleApi = {
  getWorkingDays: async (): Promise<WorkingDayListResponse> => {
    const response = await api.get("/schedule");
    return response.data;
  },

  getWorkingDay: async (id: number): Promise<WorkingDayResponse> => {
    const response = await api.get(`/schedule/${id}`);
    return response.data;
  },

  updateWorkingDay: async (
    id: number,
    data: WorkingDayRequest,
  ): Promise<WorkingDayResponse> => {
    const response = await api.put(`/schedule/${id}`, data);
    return response.data;
  },
};
