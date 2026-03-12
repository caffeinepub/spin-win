import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { SpinResult, UserProfile } from "../backend.d";
import { useActor } from "./useActor";

export function useUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSpinHistory() {
  const { actor, isFetching } = useActor();
  return useQuery<SpinResult[]>({
    queryKey: ["spinHistory"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLast10Spins();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not connected");
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });
}

export function useSpin() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (value: number): Promise<number> => {
      if (!actor) throw new Error("Not connected");
      return actor.spin(value);
    },
    onSuccess: (newScore: number) => {
      queryClient.setQueryData(["userProfile"], (old: UserProfile | null) => {
        if (!old) return old;
        return { ...old, score: newScore };
      });
      queryClient.invalidateQueries({ queryKey: ["spinHistory"] });
    },
  });
}
