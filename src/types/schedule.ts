import type { BaseResponse } from "./auth";

export type WeekDay =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY";

export interface WorkingDay {
  id: number;
  day: WeekDay;
  isActive: boolean;
  openAt: string;
  closeAt: string;
}

export interface WorkingDayRequest {
  isActive: boolean;
  openAt: string;
  closeAt: string;
}

export interface WorkingDayListData {
  items: WorkingDay[];
  meta: { page: number; size: number; total: number };
}

export type WorkingDayResponse = BaseResponse<WorkingDay>;
export type WorkingDayListResponse = BaseResponse<WorkingDayListData>;
