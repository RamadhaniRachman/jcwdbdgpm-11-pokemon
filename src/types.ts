export interface PokemonBase {
  name: string;
  url: string;
}

export interface PokemonDetail {
  id: number;
  name: string;
  types: string[];
  stats: Record<string, number>;
  sprite: string;
  baseStatTotal: number;
  specialistIndex: number;
  combatRole: string;
}
