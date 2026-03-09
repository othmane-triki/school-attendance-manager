import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useAttendance(classId: number, date?: string) {
  return useQuery({
    queryKey: [api.attendance.list.path, classId, date],
    queryFn: async () => {
      let url = buildUrl(api.attendance.list.path, { classId });
      if (date) url += `?date=${date}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch attendance");
      return api.attendance.list.responses[200].parse(await res.json());
    },
    enabled: !!classId,
  });
}

export function useMarkAttendanceBulk() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      classId: number;
      date: string;
      records: { studentId: number; status: string }[];
    }) => {
      const res = await fetch(api.attendance.markBulk.path, {
        method: api.attendance.markBulk.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to save attendance");
      return api.attendance.markBulk.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.attendance.list.path, variables.classId] });
    },
  });
}
