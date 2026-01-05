
"use client";
import React from 'react';
import { TrendingUp, MapPin } from 'lucide-react';

interface MigrationData {
    district: string;
    state: string;
    indicator_score: number;
    prediction: string;
}

export const PredictionCard = ({ data }: { data: MigrationData[] }) => {
    return (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm h-full">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
                    <TrendingUp className="mr-2 text-purple-500" size={20} />
                    Predictive Insights
                </h2>
                <span className="text-xs bg-purple-500/10 text-purple-400 px-2 py-1 rounded border border-purple-500/20">AI Forecast</span>
            </div>

            <p className="text-sm text-gray-400 mb-4">
                Based on enrolment velocity, these districts are predicted to see high inward migration in the next quarter.
            </p>

            <div className="space-y-4">
                {data.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-purple-500/10 to-transparent border border-purple-500/20">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 rounded-full bg-purple-500/20 text-purple-300">
                                <MapPin size={16} />
                            </div>
                            <div>
                                <p className="font-semibold text-white">{item.district}</p>
                                <p className="text-xs text-gray-400">{item.state}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-bold text-purple-300">{item.prediction}</p>
                            <p className="text-xs text-gray-500">Score: {item.indicator_score}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
