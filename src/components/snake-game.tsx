"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { PauseIcon, PlayIcon, RefreshCcwIcon } from "lucide-react";

enum GameState { START, PAUSE, RUNNING, GAME_OVER }
enum Direction { UP, DOWN, LEFT, RIGHT }

interface Position {
    x: number;
    y: number;
};

const initialSnake: Position[] = [{ x: 0, y: 0}];
const initialFood: Position = { x: 5, y: 5};

export default function SnakeGame() {
    const [gameState, setGameState] = useState<GameState>(GameState.START);
    const [snake, setSnake] = useState<Position[]>(initialSnake);
    const [food, setFood] = useState<Position>(initialFood);
    const [ direction, setDirection] = useState<Direction>(Direction.RIGHT);
    const[score, setScore] = useState<number>(0);
    const [highScore, setHighScore] = useState<number>(0);
    const gameInterval = useRef<NodeJS.Timeout | null>(null);

    const moveSnake = useCallback(() => {
        setSnake((prev) => {
            const newSnake = [...prev];
            const head = newSnake[0];
            let newHead: Position = {...head};

            switch(direction) {
                case Direction.UP: newHead.y -= 1; break;
                case Direction.DOWN: newHead.y += 1; break;
                case Direction.LEFT: newHead.x -= 1; break;
                case Direction.RIGHT: newHead.x += 1; break;
            }
            newSnake.unshift(newHead);

            if (newHead.x === food.x && newHead.y === food.y) {
                setFood({ x: Math.floor(Math.random() * 10), y: Math.floor(Math.random() * 10)});
                setScore((s) => s + 1);
            }
            else newSnake.pop();

            return newSnake;
        });
    }, [direction, food]);

    const handleKeyPress = useCallback((event: KeyboardEvent) => {
        switch (event.key) {
            case "ArrowUp": if (direction !== Direction.DOWN) setDirection(Direction.UP); break;
            case "ArrowDown": if (direction !== Direction.UP) setDirection(Direction.DOWN); break;
            case "ArrowLeft": if (direction !== Direction.RIGHT) setDirection(Direction.LEFT); break;
            case "ArrowRight": if (direction !== Direction.LEFT) setDirection(Direction.RIGHT); break;
        }
    }, [direction]);
    
    useEffect(() => {
        if (gameState === GameState.RUNNING) {
            gameInterval.current = setInterval(moveSnake, 200);
            document.addEventListener("keydown", handleKeyPress);
        }
        else {
            if (gameInterval.current) clearInterval(gameInterval.current);
            document.removeEventListener("keydown", handleKeyPress);
        }
        return () => {
            if (gameInterval.current) clearInterval(gameInterval.current);
            document.removeEventListener("keydown", handleKeyPress);
        };
    }, [gameState, moveSnake, handleKeyPress]);

    const startGame = () => { setSnake(initialSnake); setFood(initialFood); setScore(0); setGameState(GameState.RUNNING); };
    const pauseGame = () => setGameState(gameState === GameState.RUNNING ? GameState.PAUSE : GameState.RUNNING);
    const resetGame = () => { setGameState(GameState.START); setSnake(initialSnake); setFood(initialFood); setScore(0); };

    useEffect(() => {
        if (score > highScore)
            setHighScore(score);
    }, [score, highScore]);

    return (
        <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-[#0F0F0F] to-[#1E1E1E]">
            <div className="bg-[#1E1E1E] rounded-lg shadow-lg p-8 w-full max-w-md">
                <div className="flex items-center justify-between mb-6">
                    <div className="text-3xl font-bold text-[#FF00FF]">Snake Game</div>
                        <div className="flex gap-4">
                            <Button variant="ghost" size="icon" onClick={startGame} className="text-[#00FFFF]"><PlayIcon className="w-6 h-6" /></Button>
                            <Button variant="ghost" size="icon" onClick={pauseGame} className="text-[#00FFFF]"><PauseIcon className="w-6 h-6" /></Button>
                            <Button variant="ghost" size="icon" onClick={resetGame} className="text-[#00FFFF]"><RefreshCcwIcon className="w-6 h-6" /></Button>
                        </div>
                </div>

                <div className="bg-[#0F0F0F] rounded-lg grid grid-cols-10 gap-1">
                    {Array.from({length: 100}).map((_, i) => {
                        const x = i % 10, y = Math.floor(i /10);
                        const isSnake = snake.some(p => p.x === x && p.y === y);
                        const isFood = food.x === x && food.y === y;
                        return (
                            <div key={i} className={`w-5 h-5 rounded-sm ${isSnake ? "bg-[#FF00FF]" : isFood ? "bg-[#00FFFF]" : "bg-[#1E1E1E]"}`} />
                        );
                    })}
                </div>

                <div className="flex items-center justify-between mt-6 text-[#00FFFF]">
                    <div>Score: {score}</div>
                    <div>High Score: {highScore}</div>
                </div>
            </div>
        </div>
    );
}