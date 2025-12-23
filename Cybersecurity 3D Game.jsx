function App() {
  // ============================================================================
  // ARCHITECTURE OVERVIEW
  // ============================================================================
  // 1. GameEngine - Main game loop and state management
  // 2. Player - Character movement and collision detection
  // 3. ObjectManager - Handles interactive objects (computers, flashdrives, memory)
  // 4. QuestionSystem - Manages cybersecurity questions and scenarios
  // 5. LevelManager - Controls level progression and win conditions
  // 6. Renderer - 3D-like rendering using CSS transforms
  // 7. UI - HUD display for energy, level, and prompts
  // ============================================================================

  const { useState, useEffect, useRef, useCallback } = React;

  // ============================================================================
  // GAME CONFIGURATION
  // ============================================================================
  const GAME_CONFIG = {
    playerSpeed: 5,
    initialEnergy: 100,
    energyDrainRate: 10,
    flashdriveBoost: 20,
    malwareTimeLimit: 20,
    collisionDistance: 30,
    levelGoal: 3 // Objects to collect per level
  };

  // ============================================================================
  // CYBERSECURITY QUESTIONS DATABASE
  // ============================================================================
  const QUESTIONS = {
    memory: [
      {
        question: "What does 'phishing' refer to in cybersecurity?",
        options: ["A) Fishing for data", "B) Fraudulent emails to steal info", "C) Network scanning", "D) Password cracking"],
        correct: 1
      },
      {
        question: "What is two-factor authentication?",
        options: ["A) Two passwords", "B) Two security layers", "C) Two firewalls", "D) Two antivirus programs"],
        correct: 1
      },
      {
        question: "What does VPN stand for?",
        options: ["A) Virtual Private Network", "B) Very Private Network", "C) Verified Public Network", "D) Virtual Public Node"],
        correct: 0
      },
      {
        question: "What is encryption?",
        options: ["A) Deleting data", "B) Encoding data for security", "C) Backing up data", "D) Compressing data"],
        correct: 1
      }
    ],
    malware: [
      {
        scenario: "Suspicious email with attachment 'invoice.exe'",
        options: ["A) Open it", "B) Delete and report", "C) Forward it", "D) Download and scan"],
        correct: 1
      },
      {
        scenario: "Pop-up: 'Your computer is infected! Click here!'",
        options: ["A) Click the link", "B) Close and run antivirus", "C) Restart computer", "D) Ignore it"],
        correct: 1
      },
      {
        scenario: "USB drive found in parking lot",
        options: ["A) Plug it in to check", "B) Leave it alone", "C) Take it home", "D) Give to IT security"],
        correct: 3
      },
      {
        scenario: "Website certificate error appears",
        options: ["A) Proceed anyway", "B) Leave the site", "C) Disable security", "D) Clear cookies"],
        correct: 1
      }
    ]
  };

  // ============================================================================
  // LEVEL DEFINITIONS
  // ============================================================================
  const LEVELS = [
    {
      level: 1,
      name: "Security Basics",
      objects: [
        { type: 'memory', x: 100, y: 150, z: 0 },
        { type: 'flashdrive', x: 300, y: 100, z: 50 },
        { type: 'computer', x: 500, y: 200, z: 100 },
        { type: 'memory', x: 400, y: 300, z: 150 },
        { type: 'flashdrive', x: 200, y: 250, z: 200 }
      ]
    },
    {
      level: 2,
      name: "Threat Detection",
      objects: [
        { type: 'computer', x: 150, y: 100, z: 0 },
        { type: 'memory', x: 350, y: 150, z: 50 },
        { type: 'computer', x: 500, y: 250, z: 100 },
        { type: 'flashdrive', x: 250, y: 300, z: 150 },
        { type: 'memory', x: 450, y: 350, z: 200 }
      ]
    },
    {
      level: 3,
      name: "Advanced Security",
      objects: [
        { type: 'memory', x: 200, y: 100, z: 0 },
        { type: 'computer', x: 400, y: 150, z: 50 },
        { type: 'memory', x: 300, y: 250, z: 100 },
        { type: 'computer', x: 500, y: 300, z: 150 },
        { type: 'flashdrive', x: 350, y: 350, z: 200 }
      ]
    }
  ];

  // ============================================================================
  // GAME STATE MANAGEMENT
  // ============================================================================
  const [gameState, setGameState] = useState({
    player: { x: 50, y: 50, z: 0 },
    energy: GAME_CONFIG.initialEnergy,
    level: 0,
    score: 0,
    objectsCollected: 0,
    gameStatus: 'playing', // playing, paused, won, lost
    objects: LEVELS[0].objects.map((obj, i) => ({ ...obj, id: i, collected: false }))
  });

  const [prompt, setPrompt] = useState(null);
  const [timer, setTimer] = useState(null);
  const keysPressed = useRef({});
  const gameLoopRef = useRef(null);

  // ============================================================================
  // PLAYER MOVEMENT SYSTEM
  // ============================================================================
  const handleKeyDown = useCallback((e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      keysPressed.current[e.key] = true;
    }
  }, []);

  const handleKeyUp = useCallback((e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      keysPressed.current[e.key] = false;
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  // ============================================================================
  // COLLISION DETECTION SYSTEM
  // ============================================================================
  const checkCollision = (player, object) => {
    const dx = player.x - object.x;
    const dy = player.y - object.y;
    const dz = player.z - object.z;
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
    return distance < GAME_CONFIG.collisionDistance;
  };

  // ============================================================================
  // QUESTION SYSTEM HANDLERS
  // ============================================================================
  const handleMemoryCollision = (object) => {
    const question = QUESTIONS.memory[Math.floor(Math.random() * QUESTIONS.memory.length)];
    setPrompt({
      type: 'memory',
      objectId: object.id,
      question: question.question,
      options: question.options,
      correct: question.correct
    });
  };

  const handleFlashdriveCollision = (object) => {
    setGameState(prev => ({
      ...prev,
      energy: Math.min(100, prev.energy + GAME_CONFIG.flashdriveBoost),
      score: prev.score + 10,
      objectsCollected: prev.objectsCollected + 1,
      objects: prev.objects.map(obj => 
        obj.id === object.id ? { ...obj, collected: true } : obj
      )
    }));
  };

  const handleComputerCollision = (object) => {
    const scenario = QUESTIONS.malware[Math.floor(Math.random() * QUESTIONS.malware.length)];
    setPrompt({
      type: 'computer',
      objectId: object.id,
      scenario: scenario.scenario,
      options: scenario.options,
      correct: scenario.correct
    });
    setTimer(GAME_CONFIG.malwareTimeLimit);
  };

  // ============================================================================
  // ANSWER SUBMISSION HANDLER
  // ============================================================================
  const handleAnswer = (selectedIndex) => {
    const isCorrect = selectedIndex === prompt.correct;

    if (prompt.type === 'memory') {
      if (isCorrect) {
        setGameState(prev => ({
          ...prev,
          score: prev.score + 20,
          objectsCollected: prev.objectsCollected + 1,
          objects: prev.objects.map(obj => 
            obj.id === prompt.objectId ? { ...obj, collected: true } : obj
          )
        }));
      } else {
        setGameState(prev => ({
          ...prev,
          energy: Math.max(0, prev.energy - 5)
        }));
      }
    } else if (prompt.type === 'computer') {
      if (isCorrect) {
        setGameState(prev => ({
          ...prev,
          score: prev.score + 30,
          objectsCollected: prev.objectsCollected + 1,
          objects: prev.objects.map(obj => 
            obj.id === prompt.objectId ? { ...obj, collected: true } : obj
          )
        }));
      } else {
        setGameState(prev => ({
          ...prev,
          energy: Math.max(0, prev.energy - GAME_CONFIG.energyDrainRate)
        }));
      }
      setTimer(null);
    }

    setPrompt(null);
  };

  // ============================================================================
  // MALWARE TIMER SYSTEM
  // ============================================================================
  useEffect(() => {
    if (timer !== null && timer > 0 && prompt?.type === 'computer') {
      const interval = setInterval(() => {
        setTimer(prev => {
          if (prev <= 1) {
            setGameState(prevState => ({
              ...prevState,
              energy: Math.max(0, prevState.energy - GAME_CONFIG.energyDrainRate)
            }));
            setPrompt(null);
            return null;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer, prompt]);

  // ============================================================================
  // LEVEL PROGRESSION SYSTEM
  // ============================================================================
  useEffect(() => {
    if (gameState.objectsCollected >= GAME_CONFIG.levelGoal && gameState.gameStatus === 'playing') {
      const nextLevel = gameState.level + 1;
      if (nextLevel < LEVELS.length) {
        setTimeout(() => {
          setGameState(prev => ({
            ...prev,
            level: nextLevel,
            objectsCollected: 0,
            player: { x: 50, y: 50, z: 0 },
            objects: LEVELS[nextLevel].objects.map((obj, i) => ({ 
              ...obj, 
              id: `${nextLevel}-${i}`, 
              collected: false 
            }))
          }));
        }, 1000);
      } else {
        setGameState(prev => ({ ...prev, gameStatus: 'won' }));
      }
    }
  }, [gameState.objectsCollected, gameState.level, gameState.gameStatus]);

  // ============================================================================
  // GAME OVER DETECTION
  // ============================================================================
  useEffect(() => {
    if (gameState.energy <= 0 && gameState.gameStatus === 'playing') {
      setGameState(prev => ({ ...prev, gameStatus: 'lost' }));
    }
  }, [gameState.energy, gameState.gameStatus]);

  // ============================================================================
  // MAIN GAME LOOP
  // ============================================================================
  useEffect(() => {
    if (gameState.gameStatus !== 'playing' || prompt) return;

    gameLoopRef.current = setInterval(() => {
      setGameState(prev => {
        let newPlayer = { ...prev.player };

        // Movement logic
        if (keysPressed.current['ArrowUp']) newPlayer.y -= GAME_CONFIG.playerSpeed;
        if (keysPressed.current['ArrowDown']) newPlayer.y += GAME_CONFIG.playerSpeed;
        if (keysPressed.current['ArrowLeft']) newPlayer.x -= GAME_CONFIG.playerSpeed;
        if (keysPressed.current['ArrowRight']) newPlayer.x += GAME_CONFIG.playerSpeed;

        // Boundary checking
        newPlayer.x = Math.max(0, Math.min(600, newPlayer.x));
        newPlayer.y = Math.max(0, Math.min(400, newPlayer.y));
        newPlayer.z = Math.max(0, Math.min(250, newPlayer.z));

        // Collision detection
        prev.objects.forEach(obj => {
          if (!obj.collected && checkCollision(newPlayer, obj)) {
            if (obj.type === 'memory') handleMemoryCollision(obj);
            else if (obj.type === 'flashdrive') handleFlashdriveCollision(obj);
            else if (obj.type === 'computer') handleComputerCollision(obj);
          }
        });

        return { ...prev, player: newPlayer };
      });
    }, 50);

    return () => clearInterval(gameLoopRef.current);
  }, [gameState.gameStatus, prompt]);

  // ============================================================================
  // RESTART GAME FUNCTION
  // ============================================================================
  const restartGame = () => {
    setGameState({
      player: { x: 50, y: 50, z: 0 },
      energy: GAME_CONFIG.initialEnergy,
      level: 0,
      score: 0,
      objectsCollected: 0,
      gameStatus: 'playing',
      objects: LEVELS[0].objects.map((obj, i) => ({ ...obj, id: i, collected: false }))
    });
    setPrompt(null);
    setTimer(null);
  };

  // ============================================================================
  // RENDERING SYSTEM
  // ============================================================================
  const getObjectColor = (type) => {
    switch(type) {
      case 'memory': return '#3b82f6';
      case 'flashdrive': return '#10b981';
      case 'computer': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getObjectIcon = (type) => {
    switch(type) {
      case 'memory': return '🧠';
      case 'flashdrive': return '💾';
      case 'computer': return '💻';
      default: return '📦';
    }
  };

  // ============================================================================
  // UI RENDERING
  // ============================================================================
  return (
    <div className="w-full h-screen bg-gray-900 flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* HUD */}
      <div className="w-full max-w-4xl mb-4 flex justify-between items-center text-white">
        <div className="bg-gray-800 px-4 py-2 rounded">
          <span className="font-bold">Level: {gameState.level + 1}</span>
          <span className="ml-2 text-sm text-gray-400">{LEVELS[gameState.level].name}</span>
        </div>
        <div className="bg-gray-800 px-4 py-2 rounded">
          <span className="font-bold">Score: {gameState.score}</span>
        </div>
        <div className="bg-gray-800 px-4 py-2 rounded">
          <span className="font-bold">Progress: {gameState.objectsCollected}/{GAME_CONFIG.levelGoal}</span>
        </div>
        <div className="bg-gray-800 px-4 py-2 rounded">
          <span className="font-bold">Energy: </span>
          <span className={gameState.energy > 30 ? 'text-green-400' : 'text-red-400'}>
            {gameState.energy}%
          </span>
        </div>
      </div>

      {/* Game Canvas */}
      <div className="relative w-full max-w-4xl h-96 bg-gray-800 rounded-lg overflow-hidden border-4 border-gray-700"
           style={{ perspective: '1000px' }}>

        {/* 3D Environment */}
        <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
          {/* Grid Floor */}
          <div className="absolute inset-0 opacity-20"
               style={{
                 backgroundImage: 'linear-gradient(0deg, #4b5563 1px, transparent 1px), linear-gradient(90deg, #4b5563 1px, transparent 1px)',
                 backgroundSize: '40px 40px'
               }} />

          {/* Objects */}
          {gameState.objects.map(obj => !obj.collected && (
            <div key={obj.id}
                 className="absolute transition-all duration-100"
                 style={{
                   left: `${obj.x}px`,
                   top: `${obj.y}px`,
                   transform: `translateZ(${obj.z}px) scale(${1 + obj.z / 500})`,
                   fontSize: '32px',
                   filter: `drop-shadow(0 0 10px ${getObjectColor(obj.type)})`
                 }}>
              {getObjectIcon(obj.type)}
            </div>
          ))}

          {/* Player */}
          <div className="absolute transition-all duration-100"
               style={{
                 left: `${gameState.player.x}px`,
                 top: `${gameState.player.y}px`,
                 transform: `translateZ(${gameState.player.z}px) scale(${1 + gameState.player.z / 500})`,
                 fontSize: '32px',
                 filter: 'drop-shadow(0 0 10px #fbbf24)'
               }}>
            🚶
          </div>
        </div>
      </div>

      {/* Controls Info */}
      <div className="mt-4 text-white text-center text-sm">
        <p>Use <span className="bg-gray-700 px-2 py-1 rounded">Arrow Keys</span> to move</p>
        <p className="mt-1 text-gray-400">
          🧠 Memory = Questions | 💾 Flashdrive = Energy Boost | 💻 Computer = Malware Challenge
        </p>
      </div>

      {/* Prompt Modal */}
      {prompt && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-lg max-w-md w-full mx-4 border-2 border-gray-600">
            <h3 className="text-xl font-bold text-white mb-4">
              {prompt.type === 'memory' ? '🧠 Memory Challenge' : '💻 Malware Alert!'}
            </h3>
            {timer !== null && (
              <div className="mb-4 text-center">
                <span className={`text-2xl font-bold ${timer <= 5 ? 'text-red-400' : 'text-yellow-400'}`}>
                  ⏱️ {timer}s
                </span>
              </div>
            )}
            <p className="text-white mb-4">
              {prompt.question || prompt.scenario}
            </p>
            <div className="space-y-2">
              {prompt.options.map((option, index) => (
                <button key={index}
                        onClick={() => handleAnswer(index)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors text-left">
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Game Over Modal */}
      {gameState.gameStatus === 'lost' && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-8 rounded-lg text-center border-2 border-red-600">
            <h2 className="text-3xl font-bold text-red-400 mb-4">Game Over!</h2>
            <p className="text-white mb-2">Final Score: {gameState.score}</p>
            <p className="text-gray-400 mb-6">Level Reached: {gameState.level + 1}</p>
            <button onClick={restartGame}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold">
              Restart Game
            </button>
          </div>
        </div>
      )}

      {/* Victory Modal */}
      {gameState.gameStatus === 'won' && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-8 rounded-lg text-center border-2 border-green-600">
            <h2 className="text-3xl font-bold text-green-400 mb-4">🎉 Victory!</h2>
            <p className="text-white mb-2">You completed all levels!</p>
            <p className="text-white mb-2">Final Score: {gameState.score}</p>
            <p className="text-gray-400 mb-6">You're a cybersecurity expert!</p>
            <button onClick={restartGame}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold">
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}