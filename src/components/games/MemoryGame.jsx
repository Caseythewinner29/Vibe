import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';

const emojis = ['🎮', '🎯', '🎨', '🎭', '🎪', '🎸', '🎲', '🎰'];

export default function MemoryGame() {
    const [cards, setCards] = useState([]);
    const [flipped, setFlipped] = useState([]);
    const [matched, setMatched] = useState([]);
    const [moves, setMoves] = useState(0);
    const [isWon, setIsWon] = useState(false);

    useEffect(() => {
        initGame();
    }, []);

    const initGame = () => {
        const shuffled = [...emojis, ...emojis]
            .sort(() => Math.random() - 0.5)
            .map((emoji, i) => ({ id: i, emoji }));
        setCards(shuffled);
        setFlipped([]);
        setMatched([]);
        setMoves(0);
        setIsWon(false);
    };

    const handleClick = (index) => {
        if (flipped.length === 2 || flipped.includes(index) || matched.includes(index)) return;
        
        const newFlipped = [...flipped, index];
        setFlipped(newFlipped);

        if (newFlipped.length === 2) {
            setMoves(moves + 1);
            const [first, second] = newFlipped;
            
            if (cards[first].emoji === cards[second].emoji) {
                setMatched([...matched, first, second]);
                setFlipped([]);
                
                if (matched.length + 2 === cards.length) {
                    setIsWon(true);
                }
            } else {
                setTimeout(() => setFlipped([]), 1000);
            }
        }
    };

    return (
        <div className="bg-white rounded-2xl p-8 border border-stone-200">
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-stone-800 mb-2">Memory Match</h2>
                    <div className="flex items-center justify-center gap-6 text-stone-500">
                        <span>Moves: {moves}</span>
                        <span>Matched: {matched.length / 2}/{emojis.length}</span>
                    </div>
                </div>

                {isWon && (
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="text-center mb-6 bg-green-500/20 border border-green-500/30 rounded-xl p-4"
                    >
                        <Trophy className="w-8 h-8 text-green-400 mx-auto mb-2" />
                        <p className="text-green-400 font-semibold">You won in {moves} moves! 🎉</p>
                    </motion.div>
                )}

                <div className="grid grid-cols-4 gap-3 mb-6">
                    {cards.map((card, i) => (
                        <motion.button
                            key={card.id}
                            onClick={() => handleClick(i)}
                            className={`aspect-square rounded-xl text-4xl font-bold transition-all ${
                                flipped.includes(i) || matched.includes(i)
                                    ? 'bg-[rgb(var(--accent-rgb))]'
                                    : 'bg-stone-100'
                            }`}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            {(flipped.includes(i) || matched.includes(i)) ? card.emoji : '❓'}
                        </motion.button>
                    ))}
                </div>

                <Button
                    onClick={initGame}
                    className="w-full bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]"
                >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    New Game
                </Button>
            </div>
        </div>
    );
}