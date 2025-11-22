export interface Tile {
  id: string;
  imageUrl: string;
  isFlipped: boolean;
  isMatched: boolean;
  pairId: number;
}

export function createGameBoard(imageUrls: string[]): Tile[] {
  const tiles: Tile[] = [];

  imageUrls.forEach((url, index) => {
    tiles.push({
      id: `${index}-a`,
      imageUrl: url,
      isFlipped: false,
      isMatched: false,
      pairId: index,
    });
    tiles.push({
      id: `${index}-b`,
      imageUrl: url,
      isFlipped: false,
      isMatched: false,
      pairId: index,
    });
  });

  return shuffleArray(tiles);
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function checkMatch(tile1: Tile, tile2: Tile): boolean {
  return tile1.pairId === tile2.pairId;
}

export const DEFAULT_IMAGES = [
  'https://images.pexels.com/photos/1108099/pexels-photo-1108099.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/2662116/pexels-photo-2662116.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/1591447/pexels-photo-1591447.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/1287145/pexels-photo-1287145.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/1586298/pexels-photo-1586298.jpeg?auto=compress&cs=tinysrgb&w=400',
  'https://images.pexels.com/photos/2662875/pexels-photo-2662875.jpeg?auto=compress&cs=tinysrgb&w=400',
];
