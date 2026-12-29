// api/fanlink.ts
import apiClient from "@/lib/apiClient";
import { ReleaseAndTracksResponse } from "@/types/fanlink";

/**
 * Fetch a release and its tracks by UPC code.
 * Endpoint: GET /everyone/get-release-and-tracks/:upc
 */
export async function getReleaseAndTracksByUpc(
  upc: string,
): Promise<ReleaseAndTracksResponse> {
  const response = await apiClient.get<ReleaseAndTracksResponse>(
    `/everyone/get-release-and-tracks/${upc}`,
  );
  return response.data;
}

/**
 * Fetch a release and its tracks by slug.
 * Endpoint: GET /everyone/get-release-by-slug/:slug
 *
 * Example slug: "reflection-iba-philipiano"
 * The slug is stored as release.slug on the backend.
 */
export async function getReleaseBySlug(
  slug: string,
): Promise<ReleaseAndTracksResponse> {
  const response = await apiClient.get<ReleaseAndTracksResponse>(
    `/everyone/get-release-by-slug/${slug}`,
  );
  return response.data;
}

export interface JoinResult {
  artist: { id: string; name: string };
  channels: ("email" | "whatsapp")[];
  alreadySubscribed: boolean;
  accountExists: boolean;
  claimToken: string | null;
}

/**
 * Join an artist's release alerts by email and/or WhatsApp.
 * Endpoint: POST /fan/public/subscriptions
 */
export async function joinArtist(input: {
  releaseSlug?: string;
  artistId?: string;
  email?: string;
  phone?: string;
  consent: boolean;
}): Promise<JoinResult> {
  const response = await apiClient.post(`/fan/public/subscriptions`, input);
  return (response.data?.data ?? response.data) as JoinResult;
}

export async function unsubscribeByToken(token: string) {
  const response = await apiClient.post(
    `/fan/public/subscriptions/unsubscribe/${encodeURIComponent(token)}`,
  );
  return response.data;
}
