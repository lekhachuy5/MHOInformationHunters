/**
 * Hook truy vấn dữ liệu (TanStack Query). Component trình bày KHÔNG gọi Supabase trực tiếp
 * (DOCUMENTATION 5.3). Mỗi trang nhân vật = 1 get_character_profile + 1 list_characters.
 */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { usePatch } from '@/app/PatchProvider';
import type { CharacterListItem, CharacterProfile, GamePatch, PatchChanges, Team } from './types';

const FIVE_MIN = 5 * 60 * 1000;

// RPC trả jsonb nên kiểu dữ liệu khai báo ở ./types; gọi qua bản không ràng buộc tên hàm.
type UntypedRpc = (fn: string, args?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
const rpcAny = supabase.rpc.bind(supabase) as unknown as UntypedRpc;

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await rpcAny(fn, args);
  if (error) throw error;
  return data as T;
}

export const queryKeys = {
  patches: ['patches'] as const,
  characters: (patch: string | null) => ['characters', patch] as const,
  profile: (slug: string, patch: string | null) => ['profile', slug, patch] as const,
  teams: (slug: string | null, patch: string | null) => ['teams', slug, patch] as const,
  patchChanges: (version: string) => ['patch-changes', version] as const,
};

export function usePatches() {
  return useQuery({
    queryKey: queryKeys.patches,
    staleTime: FIVE_MIN,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('game_patches')
        .select('id, version, ord, season, status, title, released_on')
        .order('ord', { ascending: false });
      if (error) throw error;
      return (data ?? []) as GamePatch[];
    },
  });
}

export function useCharacters() {
  const { patch } = usePatch();
  return useQuery({
    queryKey: queryKeys.characters(patch),
    staleTime: FIVE_MIN,
    queryFn: () => rpc<CharacterListItem[]>('list_characters', { p_patch: patch }),
  });
}

export function useCharacterProfile(slug: string | undefined) {
  const { patch } = usePatch();
  return useQuery({
    queryKey: queryKeys.profile(slug ?? '', patch),
    enabled: Boolean(slug),
    staleTime: FIVE_MIN,
    queryFn: () => rpc<CharacterProfile | null>('get_character_profile', { p_slug: slug, p_patch: patch }),
  });
}

/** Prefetch hồ sơ khi hover thẻ/rail (SPECS 10). */
export function usePrefetchProfile() {
  const qc = useQueryClient();
  const { patch } = usePatch();
  return (slug: string) =>
    qc.prefetchQuery({
      queryKey: queryKeys.profile(slug, patch),
      staleTime: FIVE_MIN,
      queryFn: () => rpc<CharacterProfile | null>('get_character_profile', { p_slug: slug, p_patch: patch }),
    });
}

export function useTeamsFor(slug: string | null) {
  const { patch } = usePatch();
  return useQuery({
    queryKey: queryKeys.teams(slug, patch),
    staleTime: FIVE_MIN,
    queryFn: () => rpc<Team[]>('list_teams_for', { p_slug: slug, p_patch: patch }),
  });
}

export function usePatchChanges(version: string | undefined) {
  return useQuery({
    queryKey: queryKeys.patchChanges(version ?? ''),
    enabled: Boolean(version),
    staleTime: FIVE_MIN,
    queryFn: () => rpc<PatchChanges | null>('patch_changes', { p_version: version }),
  });
}
