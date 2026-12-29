import React, { useState, useEffect } from 'react';
import { localClient } from '@/api/localClient';
import { motion } from 'framer-motion';
import { DollarSign, TrendingUp, Users, Package, Factory, ShoppingCart, Award, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function KCBusiness() {
    const [user, setUser] = useState(null);
    const [gameState, setGameState] = useState({
        cash: 10000,
        level: 1,
        xp: 0,
        xpToNext: 100,
        employees: 0,
        inventory: 0,
        production: 1,
        sales: 0,
        upgradeLevel: 1,
        marketingLevel: 1,
        factories: 1,
        lastUpdate: Date.now()
    });

    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await localClient.auth.me();
                setUser(userData);
                if (userData.kc_business) {
                    setGameState(userData.kc_business);
                }
            } catch (e) {}
        };
        loadUser();
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            setGameState(prev => {
                const timeDiff = (Date.now() - prev.lastUpdate) / 1000;
                const productionRate = prev.production * prev.factories;
                const newInventory = Math.min(prev.inventory + productionRate * timeDiff, 1000);
                const salesRate = prev.marketingLevel * 0.5;
                const itemsSold = Math.min(newInventory, salesRate * timeDiff);
                const revenue = itemsSold * 10 * prev.upgradeLevel;
                
                return {
                    ...prev,
                    inventory: newInventory - itemsSold,
                    cash: prev.cash + revenue,
                    sales: prev.sales + itemsSold,
                    lastUpdate: Date.now()
                };
            });
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (user) {
            const saveTimeout = setTimeout(() => {
                localClient.auth.updateMe({ kc_business: gameState });
            }, 2000);
            return () => clearTimeout(saveTimeout);
        }
    }, [gameState, user]);

    const hireEmployee = () => {
        const cost = (gameState.employees + 1) * 500;
        if (gameState.cash >= cost) {
            setGameState(prev => ({
                ...prev,
                cash: prev.cash - cost,
                employees: prev.employees + 1,
                production: prev.production + 0.5,
                xp: prev.xp + 10
            }));
            checkLevelUp();
        }
    };

    const upgradeProduction = () => {
        const cost = gameState.upgradeLevel * 2000;
        if (gameState.cash >= cost) {
            setGameState(prev => ({
                ...prev,
                cash: prev.cash - cost,
                upgradeLevel: prev.upgradeLevel + 1,
                production: prev.production * 1.5,
                xp: prev.xp + 25
            }));
            checkLevelUp();
        }
    };

    const upgradeMarketing = () => {
        const cost = gameState.marketingLevel * 1500;
        if (gameState.cash >= cost) {
            setGameState(prev => ({
                ...prev,
                cash: prev.cash - cost,
                marketingLevel: prev.marketingLevel + 1,
                xp: prev.xp + 20
            }));
            checkLevelUp();
        }
    };

    const buildFactory = () => {
        const cost = gameState.factories * 10000;
        if (gameState.cash >= cost) {
            setGameState(prev => ({
                ...prev,
                cash: prev.cash - cost,
                factories: prev.factories + 1,
                xp: prev.xp + 50
            }));
            checkLevelUp();
        }
    };

    const checkLevelUp = () => {
        setGameState(prev => {
            if (prev.xp >= prev.xpToNext) {
                return {
                    ...prev,
                    level: prev.level + 1,
                    xp: prev.xp - prev.xpToNext,
                    xpToNext: Math.floor(prev.xpToNext * 1.5)
                };
            }
            return prev;
        });
    };

    const formatNumber = (num) => {
        if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num.toFixed(0);
    };

    return (
        <div className="min-h-screen bg-[#0A0A0B] p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent mb-2">
                        KC Business Empire
                    </h1>
                    <div className="flex items-center gap-4 text-zinc-400">
                        <div className="flex items-center gap-2">
                            <Award className="w-4 h-4" />
                            <span>Level {gameState.level}</span>
                        </div>
                        <div className="flex-1 max-w-xs bg-zinc-800 rounded-full h-2">
                            <div 
                                className="bg-gradient-to-r from-green-500 to-emerald-500 h-full rounded-full transition-all"
                                style={{ width: `${(gameState.xp / gameState.xpToNext) * 100}%` }}
                            />
                        </div>
                        <span className="text-sm">{gameState.xp}/{gameState.xpToNext} XP</span>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <Card className="bg-zinc-900 border-zinc-800">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-green-500/20 rounded-lg">
                                    <DollarSign className="w-5 h-5 text-green-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-zinc-500">Cash</p>
                                    <p className="text-lg font-bold text-white">${formatNumber(gameState.cash)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-zinc-900 border-zinc-800">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-500/20 rounded-lg">
                                    <Users className="w-5 h-5 text-blue-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-zinc-500">Employees</p>
                                    <p className="text-lg font-bold text-white">{gameState.employees}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-zinc-900 border-zinc-800">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-purple-500/20 rounded-lg">
                                    <Package className="w-5 h-5 text-purple-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-zinc-500">Inventory</p>
                                    <p className="text-lg font-bold text-white">{formatNumber(gameState.inventory)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-zinc-900 border-zinc-800">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-orange-500/20 rounded-lg">
                                    <Factory className="w-5 h-5 text-orange-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-zinc-500">Factories</p>
                                    <p className="text-lg font-bold text-white">{gameState.factories}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Actions Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                    <motion.div whileHover={{ y: -2 }}>
                        <Card className="bg-zinc-900 border-zinc-800 h-full">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-white">
                                    <Users className="w-5 h-5 text-blue-400" />
                                    Hire Employees
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-zinc-400 text-sm mb-4">
                                    Increase production rate by hiring more workers
                                </p>
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-sm text-zinc-500">Production: +0.5/s</span>
                                    <span className="text-sm text-zinc-500">Cost: ${formatNumber((gameState.employees + 1) * 500)}</span>
                                </div>
                                <Button 
                                    onClick={hireEmployee}
                                    disabled={gameState.cash < (gameState.employees + 1) * 500}
                                    className="w-full bg-blue-500 hover:bg-blue-600"
                                >
                                    Hire Employee
                                </Button>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div whileHover={{ y: -2 }}>
                        <Card className="bg-zinc-900 border-zinc-800 h-full">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-white">
                                    <Zap className="w-5 h-5 text-yellow-400" />
                                    Upgrade Production
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-zinc-400 text-sm mb-4">
                                    Boost production efficiency and item value
                                </p>
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-sm text-zinc-500">Level: {gameState.upgradeLevel}</span>
                                    <span className="text-sm text-zinc-500">Cost: ${formatNumber(gameState.upgradeLevel * 2000)}</span>
                                </div>
                                <Button 
                                    onClick={upgradeProduction}
                                    disabled={gameState.cash < gameState.upgradeLevel * 2000}
                                    className="w-full bg-yellow-500 hover:bg-yellow-600"
                                >
                                    Upgrade
                                </Button>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div whileHover={{ y: -2 }}>
                        <Card className="bg-zinc-900 border-zinc-800 h-full">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-white">
                                    <ShoppingCart className="w-5 h-5 text-green-400" />
                                    Marketing Campaign
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-zinc-400 text-sm mb-4">
                                    Increase sales rate with better marketing
                                </p>
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-sm text-zinc-500">Level: {gameState.marketingLevel}</span>
                                    <span className="text-sm text-zinc-500">Cost: ${formatNumber(gameState.marketingLevel * 1500)}</span>
                                </div>
                                <Button 
                                    onClick={upgradeMarketing}
                                    disabled={gameState.cash < gameState.marketingLevel * 1500}
                                    className="w-full bg-green-500 hover:bg-green-600"
                                >
                                    Upgrade Marketing
                                </Button>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div whileHover={{ y: -2 }}>
                        <Card className="bg-zinc-900 border-zinc-800 h-full">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-white">
                                    <Factory className="w-5 h-5 text-orange-400" />
                                    Build Factory
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-zinc-400 text-sm mb-4">
                                    Multiply your production with additional factories
                                </p>
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-sm text-zinc-500">Owned: {gameState.factories}</span>
                                    <span className="text-sm text-zinc-500">Cost: ${formatNumber(gameState.factories * 10000)}</span>
                                </div>
                                <Button 
                                    onClick={buildFactory}
                                    disabled={gameState.cash < gameState.factories * 10000}
                                    className="w-full bg-orange-500 hover:bg-orange-600"
                                >
                                    Build Factory
                                </Button>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>

                {/* Production Stats */}
                <Card className="bg-zinc-900 border-zinc-800 mt-6">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                            <TrendingUp className="w-5 h-5 text-violet-400" />
                            Business Performance
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                                <p className="text-xs text-zinc-500 mb-1">Production Rate</p>
                                <p className="text-lg font-bold text-white">{(gameState.production * gameState.factories).toFixed(1)}/s</p>
                            </div>
                            <div>
                                <p className="text-xs text-zinc-500 mb-1">Sales Rate</p>
                                <p className="text-lg font-bold text-white">{(gameState.marketingLevel * 0.5).toFixed(1)}/s</p>
                            </div>
                            <div>
                                <p className="text-xs text-zinc-500 mb-1">Item Value</p>
                                <p className="text-lg font-bold text-white">${gameState.upgradeLevel * 10}</p>
                            </div>
                            <div>
                                <p className="text-xs text-zinc-500 mb-1">Total Sales</p>
                                <p className="text-lg font-bold text-white">{formatNumber(gameState.sales)}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}