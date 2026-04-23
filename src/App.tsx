import { useState, useEffect, useMemo } from "react";
import { fetchPokemonBatch } from "./api";
import type { PokemonDetail } from "./types";

export default function App() {
  const [pokemon, setPokemon] = useState<PokemonDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [minBst, setMinBst] = useState(0);
  const [sortBy, setSortBy] = useState<
    "id" | "specialistDesc" | "specialistAsc"
  >("id");

  useEffect(() => {
    // Pemuatan Awal: Target <= 15 permintaan API
    fetchPokemonBatch(0, 10).then((data) => {
      setPokemon(data);
      setLoading(false);
    });
  }, []);

  // PEMBUATAN INSIGHT: Hitung status dengan variansi tertinggi secara dinamis
  const dynamicInsight = useMemo(() => {
    if (pokemon.length === 0) return null;

    const statSums: Record<string, number[]> = {
      hp: [],
      attack: [],
      defense: [],
      "special-attack": [],
      "special-defense": [],
      speed: [],
    };
    pokemon.forEach((p) => {
      Object.keys(p.stats).forEach((stat) =>
        statSums[stat].push(p.stats[stat]),
      );
    });

    let highestVarianceStat = "";
    let maxVariance = 0;

    Object.entries(statSums).forEach(([statName, values]) => {
      const mean = values.reduce((a, b) => a + b, 0) / values.length;
      const variance =
        values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
      if (variance > maxVariance) {
        maxVariance = variance;
        highestVarianceStat = statName;
      }
    });

    return `Di antara Pokémon yang dimuat saat ini, status "${highestVarianceStat.toUpperCase()}" memiliki variansi tertinggi. Ini berarti status tersebut adalah pembeda yang paling tidak terduga dalam grup spesifik ini.`;
  }, [pokemon]);

  // LOGIKA PENYARINGAN & PENGURUTAN
  const displayedPokemon = useMemo(() => {
    let filtered = pokemon.filter((p) => p.baseStatTotal >= minBst);

    return filtered.sort((a, b) => {
      if (sortBy === "specialistDesc")
        return b.specialistIndex - a.specialistIndex;
      if (sortBy === "specialistAsc")
        return a.specialistIndex - b.specialistIndex;
      return a.id - b.id; // bawaan (berdasarkan pokedex)
    });
  }, [pokemon, minBst, sortBy]);

  if (loading) return <div className="loader">Memuat Data Intelijen...</div>;

  return (
    <div className="container">
      <header>
        <h1>Intelijen Data Pokémon</h1>
      </header>

      <section className="insight-panel">
        <h3>💡 Insight Dinamis</h3>
        <p>{dynamicInsight}</p>
      </section>

      <section className="controls">
        <div className="filter-group">
          <label>Min Total Status Dasar (BST): {minBst}</label>
          <input
            type="range"
            min="200"
            max="700"
            value={minBst}
            onChange={(e) => setMinBst(Number(e.target.value))}
          />
        </div>
        <div className="sort-group">
          <label>Urutkan Berdasarkan:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
          >
            <option value="id">No. Pokédex</option>
            <option value="specialistDesc">
              Paling Spesialis (Status Ekstrem)
            </option>
            <option value="specialistAsc">
              Paling Seimbang (Status Merata)
            </option>
          </select>
        </div>
      </section>

      <div className="grid">
        {displayedPokemon.map((p) => (
          <div key={p.id} className="card">
            <img src={p.sprite} alt={p.name} />
            <h3 className="capitalize">{p.name}</h3>
            <span className="role-badge">{p.combatRole}</span>
            <div className="stats-preview">
              <p>BST: {p.baseStatTotal}</p>
              <p>Indeks Spesialis: {p.specialistIndex.toFixed(1)}</p>
            </div>
            <div className="types">
              {p.types.map((t) => (
                <span key={t} className={`type-tag ${t}`}>
                  {t}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
