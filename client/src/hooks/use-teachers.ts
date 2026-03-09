import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type CreateClassTeacherRequest } from "@shared/routes";

export function useTeachers() {
  return useQuery({
    queryKey: [api.teachers.list.path],
    queryFn: async () => {
      const res = await fetch(api.teachers.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch teachers");
      return api.teachers.list.responses[200].parse(await res.json());
    },
  });
}

export function useTeacherClasses() {
  return useQuery({
    queryKey: [api.teachers.assignedClasses.path],
    queryFn: async () => {
      const res = await fetch(api.teachers.assignedClasses.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch assigned classes");
      return api.teachers.assignedClasses.responses[200].parse(await res.json());
    },
  });
}

export function useAssignTeacher() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateClassTeacherRequest) => {
      const res = await fetch(api.teachers.assign.path, {
        method: api.teachers.assign.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to assign teacher");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.teachers.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.teachers.assignedClasses.path] });
    },
  });
}
