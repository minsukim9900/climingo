export function hasBodyEmbedding(bodyEmbedding: number[] | null | undefined) {
  return Array.isArray(bodyEmbedding) && bodyEmbedding.length > 0;
}
