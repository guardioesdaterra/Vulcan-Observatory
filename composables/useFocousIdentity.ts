import type { FocousIdentity } from '~/utils/focous.mjs'

// Shared unlocked identity for the whole app: the account panel unlocks the
// vault, and reels/posts anywhere can sign with the same key. The secret
// lives only in memory — never in storage, never on the server.
const identity = ref<FocousIdentity | null>(null)

export function useFocousIdentity() {
  return identity
}
