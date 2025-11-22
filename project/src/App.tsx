import { useState } from 'react';
import NamePrompt from './components/NamePrompt';
import UploadModal from './components/UploadModal';
import GameBoard from './components/GameBoard';
import { DEFAULT_IMAGES } from './utils/gameLogic';

function App() {
  const [playerName, setPlayerName] = useState<string | null>(null);
  const [imageUrls, setImageUrls] = useState<string[]>(DEFAULT_IMAGES);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const handleNameSubmit = (name: string) => {
    setPlayerName(name);
  };

  const handleImagesUploaded = (urls: string[]) => {
    setImageUrls(urls);
    setShowUploadModal(false);
  };

  const handleUploadClick = () => {
    setShowUploadModal(true);
  };

  if (!playerName) {
    return <NamePrompt onSubmit={handleNameSubmit} />;
  }

  return (
    <>
      <GameBoard
        playerName={playerName}
        imageUrls={imageUrls}
        onUploadClick={handleUploadClick}
      />
      {showUploadModal && (
        <UploadModal
          onClose={() => setShowUploadModal(false)}
          onImagesUploaded={handleImagesUploaded}
        />
      )}
    </>
  );
}

export default App;
