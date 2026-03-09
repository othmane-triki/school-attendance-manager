import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useUserRole() {
  return useQuery({
    queryKey: [api.userRoles.get.path],
    queryFn: async () => {
      const res = await fetch(api.userRoles.get.path, { credentials: "include" });
      if (res.status === 404) return null; // No role assigned yet
      if (!res.ok) throw new Error("Failed to fetch user role");
      return api.userRoles.get.responses[200].parse(await res.json());
    },
    retry: false,
  });
}

export function useSetUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (role: string) => {
      const res = await fetch(api.userRoles.set.path, {
        method: api.userRoles.set.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to set user role");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.userRoles.get.path] });
    },
  });
}
