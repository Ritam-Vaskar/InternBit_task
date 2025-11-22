import { Trophy, RotateCcw, Timer } from 'lucide-react';

interface CompletionModalProps {
  playerName: string;
  elapsedMs: number;
  bestTimeMs?: number | null;
  onPlayAgain: () => void;
}

function formatTime(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const centiseconds = Math.floor((ms % 1000) / 10);
  return `${minutes}:${seconds.toString().padStart(2, '0')}.${centiseconds
    .toString()
    .padStart(2, '0')}`;
}

export default function CompletionModal({ playerName, elapsedMs, bestTimeMs, onPlayAgain }: CompletionModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 transform transition-all">
        <div className="flex flex-col items-center">
          <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mb-4 animate-bounce">
            <Trophy className="w-10 h-10 text-white" />
          </div>

          <h2 className="text-4xl font-bold text-gray-800 text-center mb-2">
            🎉 Congratulations!
          </h2>

          <p className="text-xl text-gray-600 text-center mb-6">
            <span className="font-semibold text-blue-600">{playerName}</span>, you matched all pairs!
          </p>
          <div className="w-full bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-3">
              <Timer className="w-6 h-6 text-blue-600" />
              <div className="flex-1">
                <p className="text-sm text-gray-600">Your Time</p>
                <p className="text-xl font-bold text-blue-700">{formatTime(elapsedMs)}</p>
              </div>
              {typeof bestTimeMs === 'number' && bestTimeMs > 0 && (
                <div className="text-right">
                  <p className="text-sm text-gray-600">Best Time</p>
                  <p className="text-xl font-bold text-green-600">{formatTime(bestTimeMs)}</p>
                </div>
              )}
            </div>
            {typeof bestTimeMs === 'number' && bestTimeMs > 0 && elapsedMs <= (bestTimeMs as number) && (
              <p className="text-sm text-green-700 mt-2 font-medium">New personal best! 🏅</p>
            )}
          </div>

          <div className="w-full space-y-3">
            <button
              onClick={onPlayAgain}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-lg font-semibold text-lg hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              Play Again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
