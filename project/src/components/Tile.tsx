import { Tile as TileType } from '../utils/gameLogic';

interface TileProps {
  tile: TileType;
  onClick: (tile: TileType) => void;
  disabled: boolean;
}

export default function Tile({ tile, onClick, disabled }: TileProps) {
  const handleClick = () => {
    if (!disabled && !tile.isFlipped && !tile.isMatched) {
      onClick(tile);
    }
  };

  return (
    <div
      className={`relative w-full aspect-square cursor-pointer transition-all duration-300 ${
        disabled && !tile.isFlipped && !tile.isMatched ? 'opacity-50' : ''
      }`}
      onClick={handleClick}
    >
      <div
        className={`w-full h-full transition-transform duration-500 transform-gpu ${
          tile.isFlipped || tile.isMatched ? 'rotate-y-180' : ''
        }`}
        style={{
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          className="absolute inset-0 backface-hidden rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 shadow-lg flex items-center justify-center"
          style={{
            backfaceVisibility: 'hidden',
          }}
        >
          <div className="text-white text-4xl font-bold opacity-50">?</div>
        </div>

        <div
          className="absolute inset-0 backface-hidden rounded-lg overflow-hidden shadow-lg"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <img
            src={tile.imageUrl}
            alt="Memory tile"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}
