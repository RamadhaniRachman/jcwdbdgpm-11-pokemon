import type { PokemonBase, PokemonDetail } from "./types";

const cache = new Map<string, PokemonDetail>();

// Fitur: Pengklasifikasi Peran Tempur (Fitur Kustom)
const determineCombatRole = (
  stats: Record<string, number>,
  specialistIndex: number,
  bst: number,
): string => {
  const offensiveProwess =
    stats["attack"] + stats["special-attack"] + stats["speed"];
  if (offensiveProwess / bst > 0.65) return "Meriam Kaca / Sweeper";
  if (stats["defense"] > 110 && stats["hp"] > 80) return "Tembok Fisik";
  if (stats["special-defense"] > 110 && stats["hp"] > 80)
    return "Tembok Spesial";
  if (specialistIndex < 15) return "Seimbang (All-Rounder)";
  return "Petarung Standar";
};

export const fetchPokemonBatch = async (
  offset = 0,
  limit = 10,
): Promise<PokemonDetail[]> => {
  // Permintaan 1: Dapatkan daftar
  const listRes = await fetch(
    `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`,
  );
  const listData = await listRes.json();

  // Permintaan 2-11: Dapatkan detail secara paralel, manfaatkan cache
  const detailedPromises = listData.results.map(async (p: PokemonBase) => {
    if (cache.has(p.name)) return cache.get(p.name)!;

    const detailRes = await fetch(p.url);
    const detailData = await detailRes.json();

    // Parsing status
    const stats: Record<string, number> = {};
    let bst = 0;
    detailData.stats.forEach((s: any) => {
      stats[s.stat.name] = s.base_stat;
      bst += s.base_stat;
    });

    // Persiapan Logika Pengurutan Kustom: Indeks Spesialis
    const statValues = Object.values(stats);
    const mean = bst / statValues.length;
    const variance =
      statValues.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) /
      statValues.length;
    const specialistIndex = Math.sqrt(variance);

    const formattedDetail: PokemonDetail = {
      id: detailData.id,
      name: detailData.name,
      types: detailData.types.map((t: any) => t.type.name),
      stats,
      sprite: detailData.sprites.front_default,
      baseStatTotal: bst,
      specialistIndex,
      combatRole: determineCombatRole(stats, specialistIndex, bst),
    };

    cache.set(p.name, formattedDetail);
    return formattedDetail;
  });

  return Promise.all(detailedPromises);
};
