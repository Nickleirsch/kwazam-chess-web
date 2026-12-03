import { useState } from 'react';
import { GameScreen } from './components/GameScreen';
import { MainMenu } from './components/MainMenu';
import { PieceDefs } from './components/PieceIcon';
import { GameState, hasSavedGame, loadGame, newGameState } from './game/game';

type Screen = 'menu' | 'game';

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [startState, setStartState] = useState<GameState>(newGameState);
  const [menuMessage, setMenuMessage] = useState('');

  return (
    <>
      <PieceDefs />
      {screen === 'game' ? (
        <GameScreen
          initialState={startState}
          onMainMenu={() => {
            setMenuMessage('');
            setScreen('menu');
          }}
        />
      ) : (
        <MainMenu
          message={menuMessage}
          hasSave={hasSavedGame()}
          onStart={() => {
            setStartState(newGameState());
            setScreen('game');
          }}
          onLoad={() => {
            const saved = loadGame();
            if (!saved) {
              setMenuMessage('No saved game could be loaded.');
              return;
            }
            setStartState(saved);
            setScreen('game');
          }}
        />
      )}
    </>
  );
}
