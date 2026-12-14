// Do not publish precise geometry or metadata for the local Xucuru Kariri community.
// Drop the entire feature so hiding it in the UI cannot leave it in the public feed.
const normalize = (value) => String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function publicProtectedFeatures(features) {
  return features.filter(({ properties }) => {
    if (normalize(properties?.kind) !== 'ti') return true
    const name = normalize(properties.name)
    const municipality = normalize(properties.municipality)
    return !(/\bxu[ck]uru\b/.test(name) && /\bkariri\b/.test(name) && /\bcaldas\b/.test(municipality))
  })
}
