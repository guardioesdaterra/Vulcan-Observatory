export type FocousIdentity = { secretKey: Uint8Array; publicKey: string; npub: string; nsec: string }
export type FocousVault = { v: 1; salt: string; iv: string; data: string }
export type FocousEvent = { id: string; pubkey: string; created_at: number; kind: number; tags: string[][]; content: string; sig: string }
export const DEFAULT_RELAYS: string[]
export function createIdentity(): FocousIdentity
export function importIdentity(nsec: string): FocousIdentity
export function identityFromSecret(secretKey: Uint8Array): FocousIdentity
export function signProfile(secretKey: Uint8Array, profile: { name: string; about: string; picture?: string }): FocousEvent
export function signPost(secretKey: Uint8Array, text: string): FocousEvent
export function isValidEvent(event: unknown): boolean
export function sealSecret(secretKey: Uint8Array, password: string): Promise<FocousVault>
export function openSecret(blob: FocousVault, password: string): Promise<Uint8Array>
export function publishToRelays(event: FocousEvent, relays?: string[], options?: { timeoutMs?: number; WebSocketImpl?: typeof WebSocket }): Promise<{ url: string; ok: boolean }[]>
export function fetchFromRelays(filter: Record<string, unknown>, relays?: string[], options?: { timeoutMs?: number; WebSocketImpl?: typeof WebSocket }): Promise<FocousEvent[]>
export function parseProfile(event: unknown): { pubkey: string; npub: string; name: string; about: string; picture: string } | null
export function npubToPubkey(npub: string): string
export function signFollowList(secretKey: Uint8Array, pubkeys: string[]): FocousEvent
export function npubFromPubkey(pubkey: string): string
export function signReaction(secretKey: Uint8Array, event: FocousEvent): FocousEvent
export function signReply(secretKey: Uint8Array, event: FocousEvent, text: string): FocousEvent
export function profileLinkUrl(slug: string): string
export function signProfileLink(secretKey: Uint8Array, slug: string): FocousEvent
export function parseProfileLink(event: unknown, expectedSlug?: string): { slug: string; url: string; pubkey: string; npub: string } | null
export function extractMentions(text: string): string[]
export function classifyNotifications(events: FocousEvent[], myPubkey: string): { type: 'reaction' | 'reply' | 'mention'; event: FocousEvent }[]
export function signReel(secretKey: Uint8Array, reel: { title: string; caption?: string; url: string; speaker?: string; poster?: string }): FocousEvent
export function reelVideoUrl(event: unknown): string
