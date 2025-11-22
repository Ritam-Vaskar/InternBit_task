import { useState, useEffect, useRef } from 'react';
import Tile from './Tile';
import CompletionModal from './CompletionModal';
import { Tile as TileType, createGameBoard, checkMatch } from '../utils/gameLogic';
import { supabase } from '../utils/supabaseClient';
import { Loader2, Upload as UploadIcon } from 'lucide-react';

interface GameBoardProps {
  playerName: string;
  imageUrls: string[];
  onUploadClick: () => void;
}

export default function GameBoard({ playerName, imageUrls, onUploadClick }: GameBoardProps) {
  const [tiles, setTiles] = useState<TileType[]>([]);
  const [flippedTiles, setFlippedTiles] = useState<TileType[]>([]);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [loading, setLoading] = useState(true);
  const [progressId, setProgressId] = useState<string | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [bestTimeMs, setBestTimeMs] = useState<number | null>(null);

  function formatLiveTime() {
    const ms = elapsedMs;
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  async function markCompletion() {
    if (!progressId || !startTimeRef.current) return;
    const final = Date.now() - startTimeRef.current;
    try {
      const { error } = await supabase
        .from('player_progress')
        .update({
          is_completed: true,
          completion_time_ms: final,
          last_active: new Date().toISOString(),
        })
        .eq('id', progressId);
      if (!error) {
        setElapsedMs(final);
        fetchBestTime();
      }
    } catch (e) {
      console.error('Error marking completion', e);
    }
  }

  useEffect(() => {
    loadOrCreateGame();
  }, [playerName, imageUrls]);

  useEffect(() => {
    if (tiles.length > 0) {
      saveProgress();
    }
  }, [tiles, matchedPairs]);

  useEffect(() => {
    if (matchedPairs > 0 && matchedPairs === imageUrls.length) {
      if (startTimeRef.current) {
        const final = Date.now() - startTimeRef.current;
        setElapsedMs(final);
      }
      markCompletion();
      setTimeout(() => setShowCompletion(true), 500);
    }
  }, [matchedPairs, imageUrls.length]);

  useEffect(() => {
    let interval: number | undefined;
    if (!showCompletion && startTimeRef.current) {
      interval = window.setInterval(() => {
        setElapsedMs(Date.now() - (startTimeRef.current as number));
      }, 250);
    }
    return () => {
      if (interval) window.clearInterval(interval);
    };
  }, [showCompletion, startTimeRef.current]);

  useEffect(() => {
    if (playerName) fetchBestTime();
  }, [playerName]);

  const fetchBestTime = async () => {
    try {
      const { data } = await supabase
        .from('player_progress')
        .select('completion_time_ms')
        .eq('player_name', playerName)
        .eq('is_completed', true)
        .not('completion_time_ms', 'is', null)
        .order('completion_time_ms', { ascending: true })
        .limit(1);
      if (data && data.length > 0) setBestTimeMs(data[0].completion_time_ms);
    } catch (e) {
      console.error('Error fetching best time', e);
    }
  };

  const loadOrCreateGame = async () => {
    try {
      const { data: existingProgress } = await supabase
        .from('player_progress')
        .select('*')
        .eq('player_name', playerName)
        .order('last_active', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (existingProgress && existingProgress.images_used.length === imageUrls.length) {
        const savedImages = existingProgress.images_used as string[];
        const imagesMatch = savedImages.every((img, idx) => img === imageUrls[idx]);

        if (imagesMatch && existingProgress.matched_pairs < imageUrls.length) {
          setProgressId(existingProgress.id);
          setTiles(existingProgress.board_state as TileType[]);
          setMatchedPairs(existingProgress.matched_pairs);
          setLoading(false);
          startTimeRef.current = Date.now();
          return;
        }
      }

      const newBoard = createGameBoard(imageUrls);
      setTiles(newBoard);
      setMatchedPairs(0);
      startTimeRef.current = Date.now();
      setElapsedMs(0);

      const { data: newProgress } = await supabase
        .from('player_progress')
        .insert({
          player_name: playerName,
          board_state: newBoard,
          matched_pairs: 0,
          images_used: imageUrls,
          is_completed: false,
          completion_time_ms: null,
        })
        .select()
        .single();

      if (newProgress) {
        setProgressId(newProgress.id);
      }
    } catch (error) {
      console.error('Error loading game:', error);
      const newBoard = createGameBoard(imageUrls);
      setTiles(newBoard);
      setMatchedPairs(0);
    } finally {
      setLoading(false);
    }
  };

  const saveProgress = async () => {
    if (!progressId) return;

    try {
      await supabase
        .from('player_progress')
        .update({
          board_state: tiles,
          matched_pairs: matchedPairs,
          last_active: new Date().toISOString(),
        })
        .eq('id', progressId);
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  };

  const handleTileClick = (clickedTile: TileType) => {
    if (isChecking || flippedTiles.length >= 2) return;
    if (!startTimeRef.current) startTimeRef.current = Date.now();

    const newFlippedTiles = [...flippedTiles, clickedTile];
    setFlippedTiles(newFlippedTiles);

    setTiles((prevTiles) =>
      prevTiles.map((tile) =>
        tile.id === clickedTile.id ? { ...tile, isFlipped: true } : tile
      )
    );

    if (newFlippedTiles.length === 2) {
      setIsChecking(true);

      setTimeout(() => {
        const [first, second] = newFlippedTiles;

        if (checkMatch(first, second)) {
          setTiles((prevTiles) =>
            prevTiles.map((tile) =>
              tile.pairId === first.pairId
                ? { ...tile, isMatched: true, isFlipped: true }
                : tile
            )
          );
          setMatchedPairs((prev) => prev + 1);
        } else {
          setTiles((prevTiles) =>
            prevTiles.map((tile) =>
              tile.id === first.id || tile.id === second.id
                ? { ...tile, isFlipped: false }
                : tile
            )
          );
        }

        setFlippedTiles([]);
        setIsChecking(false);
      }, 1000);
    }
  };

  const handlePlayAgain = async () => {
    setShowCompletion(false);
    const newBoard = createGameBoard(imageUrls);
    setTiles(newBoard);
    setMatchedPairs(0);
    setFlippedTiles([]);
    startTimeRef.current = Date.now();
    setElapsedMs(0);

    try {
      const { data: newProgress } = await supabase
        .from('player_progress')
        .insert({
          player_name: playerName,
          board_state: newBoard,
          matched_pairs: 0,
          images_used: imageUrls,
          is_completed: false,
          completion_time_ms: null,
        })
        .select()
        .single();

      if (newProgress) {
        setProgressId(newProgress.id);
      }
    } catch (error) {
      console.error('Error creating new game:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Loading your game...</p>
        </div>
      </div>
    );
  }

  const gridCols = imageUrls.length <= 6 ? 'grid-cols-4' : 'grid-cols-5';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Memory Puzzle</h1>
              <p className="text-gray-600 mt-1">
                Player: <span className="font-semibold text-blue-600">{playerName}</span>
              </p>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-center">
                <p className="text-sm text-gray-600">Matched Pairs</p>
                <p className="text-2xl font-bold text-green-600">
                  {matchedPairs} / {imageUrls.length}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Time</p>
                <p className="text-2xl font-bold text-blue-600">{formatLiveTime()}</p>
              </div>
              {bestTimeMs !== null && (
                <div className="text-center">
                  <p className="text-sm text-gray-600">Best</p>
                  <p className="text-2xl font-bold text-purple-600">{(() => {
                    const totalSeconds = Math.floor((bestTimeMs as number) / 1000);
                    const minutes = Math.floor(totalSeconds / 60);
                    const seconds = totalSeconds % 60;
                    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
                  })()}</p>
                </div>
              )}
              <button
                onClick={onUploadClick}
                className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-4 py-2 rounded-lg font-semibold hover:from-green-600 hover:to-blue-600 transition-all shadow-md flex items-center gap-2"
              >
                <UploadIcon className="w-5 h-5" />
                New Images
              </button>
            </div>
          </div>
        </div>

        <div className={`grid ${gridCols} gap-4 max-w-4xl mx-auto`}>
          {tiles.map((tile) => (
            <Tile
              key={tile.id}
              tile={tile}
              onClick={handleTileClick}
              disabled={isChecking}
            />
          ))}
        </div>
      </div>

      {showCompletion && (
        <CompletionModal
          playerName={playerName}
          elapsedMs={elapsedMs}
          bestTimeMs={bestTimeMs}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  );
}
