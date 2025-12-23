function App() {
  // ============================================================================
  // ENHANCED ARCHITECTURE OVERVIEW - FIRST PERSON EDITION
  // ============================================================================
  // 1. FirstPersonCamera - Camera rotation and movement system
  // 2. PlayerController - WASD/Arrow key movement with rotation
  // 3. ObjectManager - 3D positioned objects with real images
  // 4. ProximityDetection - Automatic prompt triggering
  // 5. QuestionSystem - Cybersecurity challenges
  // 6. LevelManager - Progressive difficulty
  // 7. FirstPersonRenderer - 3D perspective rendering
  // 8. EnhancedUI - Health bar graphics and immersive HUD
  // ============================================================================

  const { useState, useEffect, useRef, useCallback } = React;

  // ============================================================================
  // GAME CONFIGURATION
  // ============================================================================
  const GAME_CONFIG = {
    moveSpeed: 3,
    rotateSpeed: 3,
    initialEnergy: 100,
    energyDrainRate: 10,
    flashdriveBoost: 20,
    malwareTimeLimit: 20,
    proximityDistance: 80,
    levelGoal: 3,
    fov: 60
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
      },
      {
        question: "What is a firewall?",
        options: ["A) Physical barrier", "B) Network security system", "C) Antivirus software", "D) Password manager"],
        correct: 1
      },
      {
        question: "What does HTTPS indicate?",
        options: ["A) Fast connection", "B) Secure encrypted connection", "C) Government website", "D) Mobile-friendly site"],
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
      },
      {
        scenario: "Colleague asks for your password via text",
        options: ["A) Send it immediately", "B) Never share passwords", "C) Share if you trust them", "D) Send half of it"],
        correct: 1
      },
      {
        scenario: "Software update from unknown source",
        options: ["A) Install immediately", "B) Verify source first", "C) Ignore it", "D) Share with others"],
        correct: 1
      }
    ]
  };

  // ============================================================================
  // LEVEL DEFINITIONS - 3D SPACE COORDINATES
  // ============================================================================
  const LEVELS = [
    {
      level: 1,
      name: "Security Basics",
      objects: [
        { type: 'memory', x: 200, y: 0, z: -300 },
        { type: 'flashdrive', x: -150, y: 0, z: -200 },
        { type: 'computer', x: 300, y: 0, z: -400 },
        { type: 'memory', x: -250, y: 0, z: -350 },
        { type: 'flashdrive', x: 100, y: 0, z: -250 }
      ]
    },
    {
      level: 2,
      name: "Threat Detection",
      objects: [
        { type: 'computer', x: 150, y: 0, z: -280 },
        { type: 'memory', x: -200, y: 0, z: -320 },
        { type: 'computer', x: 250, y: 0, z: -450 },
        { type: 'flashdrive', x: -100, y: 0, z: -380 },
        { type: 'memory', x: 180, y: 0, z: -350 }
      ]
    },
    {
      level: 3,
      name: "Advanced Security",
      objects: [
        { type: 'memory', x: 220, y: 0, z: -300 },
        { type: 'computer', x: -180, y: 0, z: -400 },
        { type: 'memory', x: 120, y: 0, z: -350 },
        { type: 'computer', x: -220, y: 0, z: -280 },
        { type: 'flashdrive', x: 0, y: 0, z: -320 }
      ]
    }
  ];

  // ============================================================================
  // GAME STATE MANAGEMENT
  // ============================================================================
  const [gameState, setGameState] = useState({
    player: { 
      x: 0, 
      y: 0, 
      z: 0, 
      rotation: 0,
      velocityX: 0,
      velocityZ: 0
    },
    energy: GAME_CONFIG.initialEnergy,
    level: 0,
    score: 0,
    objectsCollected: 0,
    gameStatus: 'playing',
    objects: LEVELS[0].objects.map((obj, i) => ({ ...obj, id: i, collected: false }))
  });

  const [prompt, setPrompt] = useState(null);
  const [timer, setTimer] = useState(null);
  const [nearbyObject, setNearbyObject] = useState(null);
  const keysPressed = useRef({});
  const gameLoopRef = useRef(null);

  // ============================================================================
  // PLAYER MOVEMENT SYSTEM - FIRST PERSON
  // ============================================================================
  const handleKeyDown = useCallback((e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key.toLowerCase())) {
      e.preventDefault();
      keysPressed.current[e.key] = true;
    }
  }, []);

  const handleKeyUp = useCallback((e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key.toLowerCase())) {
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
  // PROXIMITY DETECTION SYSTEM
  // ============================================================================
  const checkProximity = (player, object) => {
    const dx = player.x - object.x;
    const dz = player.z - object.z;
    const distance = Math.sqrt(dx * dx + dz * dz);
    return distance;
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
    setNearbyObject(null);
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
    setNearbyObject(null);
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
            setNearbyObject(null);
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
            player: { x: 0, y: 0, z: 0, rotation: 0, velocityX: 0, velocityZ: 0 },
            objects: LEVELS[nextLevel].objects.map((obj, i) => ({ 
              ...obj, 
              id: `${nextLevel}-${i}`, 
              collected: false 
            }))
          }));
          setNearbyObject(null);
        }, 1500);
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
  // MAIN GAME LOOP - FIRST PERSON MOVEMENT
  // ============================================================================
  useEffect(() => {
    if (gameState.gameStatus !== 'playing' || prompt) return;

    gameLoopRef.current = setInterval(() => {
      setGameState(prev => {
        let newPlayer = { ...prev.player };

        // Rotation (Left/Right arrows)
        if (keysPressed.current['ArrowLeft'] || keysPressed.current['a']) {
          newPlayer.rotation += GAME_CONFIG.rotateSpeed;
        }
        if (keysPressed.current['ArrowRight'] || keysPressed.current['d']) {
          newPlayer.rotation -= GAME_CONFIG.rotateSpeed;
        }

        // Forward/Backward movement (Up/Down arrows)
        const rad = (newPlayer.rotation * Math.PI) / 180;
        if (keysPressed.current['ArrowUp'] || keysPressed.current['w']) {
          newPlayer.x += Math.sin(rad) * GAME_CONFIG.moveSpeed;
          newPlayer.z += Math.cos(rad) * GAME_CONFIG.moveSpeed;
        }
        if (keysPressed.current['ArrowDown'] || keysPressed.current['s']) {
          newPlayer.x -= Math.sin(rad) * GAME_CONFIG.moveSpeed;
          newPlayer.z -= Math.cos(rad) * GAME_CONFIG.moveSpeed;
        }

        // Boundary checking
        newPlayer.x = Math.max(-400, Math.min(400, newPlayer.x));
        newPlayer.z = Math.max(-500, Math.min(100, newPlayer.z));

        // Proximity detection for automatic prompts
        let closestObject = null;
        let closestDistance = Infinity;

        prev.objects.forEach(obj => {
          if (!obj.collected) {
            const distance = checkProximity(newPlayer, obj);
            if (distance < GAME_CONFIG.proximityDistance && distance < closestDistance) {
              closestDistance = distance;
              closestObject = obj;
            }
          }
        });

        if (closestObject && !nearbyObject) {
          setNearbyObject(closestObject);
          // Auto-trigger interaction
          setTimeout(() => {
            if (closestObject.type === 'memory') handleMemoryCollision(closestObject);
            else if (closestObject.type === 'flashdrive') handleFlashdriveCollision(closestObject);
            else if (closestObject.type === 'computer') handleComputerCollision(closestObject);
          }, 100);
        } else if (!closestObject && nearbyObject) {
          setNearbyObject(null);
        }

        return { ...prev, player: newPlayer };
      });
    }, 50);

    return () => clearInterval(gameLoopRef.current);
  }, [gameState.gameStatus, prompt, nearbyObject]);

  // ============================================================================
  // RESTART GAME FUNCTION
  // ============================================================================
  const restartGame = () => {
    setGameState({
      player: { x: 0, y: 0, z: 0, rotation: 0, velocityX: 0, velocityZ: 0 },
      energy: GAME_CONFIG.initialEnergy,
      level: 0,
      score: 0,
      objectsCollected: 0,
      gameStatus: 'playing',
      objects: LEVELS[0].objects.map((obj, i) => ({ ...obj, id: i, collected: false }))
    });
    setPrompt(null);
    setTimer(null);
    setNearbyObject(null);
  };

  // ============================================================================
  // 3D RENDERING CALCULATIONS
  // ============================================================================
  const projectObject = (obj, player) => {
    // Transform object position relative to player
    const dx = obj.x - player.x;
    const dz = obj.z - player.z;

    // Rotate based on player rotation
    const rad = (player.rotation * Math.PI) / 180;
    const rotatedX = dx * Math.cos(rad) - dz * Math.sin(rad);
    const rotatedZ = dx * Math.sin(rad) + dz * Math.cos(rad);

    // Don't render objects behind the player
    if (rotatedZ < 10) return null;

    // Perspective projection
    const scale = 300 / rotatedZ;
    const screenX = rotatedX * scale;
    const screenY = obj.y * scale;

    return {
      x: screenX,
      y: screenY,
      scale: scale,
      distance: rotatedZ
    };
  };

  // ============================================================================
  // UI RENDERING
  // ============================================================================
  return (
    <div className="w-full h-screen bg-black flex flex-col items-center justify-center overflow-hidden relative">
      {/* Background - Server Room */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: 'url("premium_photo-1661386253258-64ab9521ce89.jpeg")',
          filter: 'brightness(0.6)',
          transform: `translateX(${gameState.player.rotation * 2}px)`
        }}
      />

      {/* Vignette Effect */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle, transparent 40%, rgba(0,0,0,0.8) 100%)'
        }}
      />

      {/* HUD - Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start z-20">
        <div className="flex flex-col gap-2">
          <div className="bg-black bg-opacity-70 px-4 py-2 rounded border border-cyan-500">
            <span className="text-cyan-400 font-bold text-sm">LEVEL {gameState.level + 1}</span>
            <span className="ml-2 text-cyan-300 text-xs">{LEVELS[gameState.level].name}</span>
          </div>
          <div className="bg-black bg-opacity-70 px-4 py-2 rounded border border-cyan-500">
            <span className="text-cyan-400 font-bold text-sm">SCORE: </span>
            <span className="text-white text-sm">{gameState.score}</span>
          </div>
          <div className="bg-black bg-opacity-70 px-4 py-2 rounded border border-cyan-500">
            <span className="text-cyan-400 font-bold text-sm">PROGRESS: </span>
            <span className="text-white text-sm">{gameState.objectsCollected}/{GAME_CONFIG.levelGoal}</span>
          </div>
        </div>

        {/* Health Bar - Top Right */}
        <div className="flex flex-col items-end gap-2">
          <div className="relative w-64 h-16">
            <img 
              src="Green Health Bars.jpg" 
              alt="Health Bar"
              className="w-full h-full object-contain"
              style={{
                filter: gameState.energy < 30 ? 'hue-rotate(120deg) saturate(2)' : 'none'
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white font-bold text-xl drop-shadow-lg">
                {gameState.energy}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3D Game View */}
      <div className="relative w-full h-full flex items-center justify-center">
        <div className="relative w-full h-full" style={{ perspective: '800px' }}>
          {/* Render Objects in 3D Space */}
          {gameState.objects.map(obj => {
            if (obj.collected) return null;

            const projected = projectObject(obj, gameState.player);
            if (!projected) return null;

            const size = 80 * projected.scale;

            return (
              <div
                key={obj.id}
                className="absolute transition-all duration-100"
                style={{
                  left: `calc(50% + ${projected.x}px)`,
                  top: `calc(50% + ${projected.y}px)`,
                  transform: 'translate(-50%, -50%)',
                  width: `${size}px`,
                  height: `${size}px`,
                  opacity: Math.min(1, projected.scale * 2),
                  filter: nearbyObject?.id === obj.id ? 'drop-shadow(0 0 20px cyan)' : 'none'
                }}
              >
                {obj.type === 'flashdrive' && (
                  <img src="flashdrive.jpeg" alt="Flashdrive" className="w-full h-full object-contain" />
                )}
                {obj.type === 'memory' && (
                  <img src="RAM.webp" alt="Memory" className="w-full h-full object-contain" />
                )}
                {obj.type === 'computer' && (
                  <div className="w-full h-full flex items-center justify-center text-6xl">
                    💻
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Crosshair */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="w-8 h-8 border-2 border-cyan-400 rounded-full opacity-50" />
          <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-cyan-400 rounded-full transform -translate-x-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Controls Info */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-center z-20">
        <div className="bg-black bg-opacity-70 px-6 py-3 rounded border border-cyan-500">
          <p className="text-cyan-400 text-sm">
            <span className="bg-gray-800 px-2 py-1 rounded mx-1">↑/W</span> Forward
            <span className="bg-gray-800 px-2 py-1 rounded mx-1">↓/S</span> Backward
            <span className="bg-gray-800 px-2 py-1 rounded mx-1">←/A</span> Turn Left
            <span className="bg-gray-800 px-2 py-1 rounded mx-1">→/D</span> Turn Right
          </p>
          <p className="text-cyan-300 text-xs mt-1">
            Get close to objects to interact automatically
          </p>
        </div>
      </div>

      {/* Prompt Modal */}
      {prompt && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
          <div className="bg-gray-900 p-6 rounded-lg max-w-md w-full mx-4 border-4 border-cyan-500 shadow-2xl">
            <h3 className="text-2xl font-bold text-cyan-400 mb-4">
              {prompt.type === 'memory' ? '🧠 MEMORY CHALLENGE' : '💻 MALWARE ALERT!'}
            </h3>
            {timer !== null && (
              <div className="mb-4 text-center">
                <span className={`text-3xl font-bold ${timer <= 5 ? 'text-red-400' : 'text-yellow-400'}`}>
                  ⏱️ {timer}s
                </span>
              </div>
            )}
            <p className="text-white mb-6 text-lg">
              {prompt.question || prompt.scenario}
            </p>
            <div className="space-y-3">
              {prompt.options.map((option, index) => (
                <button key={index}
                        onClick={() => handleAnswer(index)}
                        className="w-full bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-3 rounded transition-colors text-left font-semibold border-2 border-cyan-400">
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Game Over Modal */}
      {gameState.gameStatus === 'lost' && (
        <div className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-50">
          <div className="bg-gray-900 p-8 rounded-lg text-center border-4 border-red-600 shadow-2xl">
            <h2 className="text-4xl font-bold text-red-400 mb-4">SYSTEM COMPROMISED</h2>
            <p className="text-white mb-2 text-xl">Final Score: {gameState.score}</p>
            <p className="text-gray-400 mb-6">Level Reached: {gameState.level + 1}</p>
            <button onClick={restartGame}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white px-8 py-4 rounded-lg font-bold text-lg border-2 border-cyan-400">
              RESTART MISSION
            </button>
          </div>
        </div>
      )}

      {/* Victory Modal */}
      {gameState.gameStatus === 'won' && (
        <div className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-50">
          <div className="bg-gray-900 p-8 rounded-lg text-center border-4 border-green-600 shadow-2xl">
            <h2 className="text-4xl font-bold text-green-400 mb-4">🎉 MISSION COMPLETE!</h2>
            <p className="text-white mb-2 text-xl">All levels secured!</p>
            <p className="text-white mb-2 text-xl">Final Score: {gameState.score}</p>
            <p className="text-gray-400 mb-6">You're a cybersecurity expert!</p>
            <button onClick={restartGame}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white px-8 py-4 rounded-lg font-bold text-lg border-2 border-cyan-400">
              NEW MISSION
            </button>
          </div>
        </div>
      )}
    </div>
  );
}