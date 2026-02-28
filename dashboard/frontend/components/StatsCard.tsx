
import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils'; // We'll need to create this utility or just inline it

interface StatsCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    description?: string;
    trend?: 'up' | 'down' | 'neutral';
    color?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, description, trend, color = "blue" }) => {
    return (
        <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-6 rounded-2xl shadow-xl hover:bg-white/10 transition-all duration-300 group">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">{title}</p>
                    <h3 className="text-3xl font-bold text-white mt-2 group-hover:scale-105 transition-transform origin-left">
                        {value}
                    </h3>
                </div>
                <div className={`p-3 rounded-xl bg-${color}-500/20 text-${color}-400`}>
                    <Icon size={24} />
                </div>
                    {trend === 'up' && <span className="text-green-400 mr-2">↑</span>}
                    {trend === 'down' && <span className="text-red-400 mr-2">↓</span>}
            {description && (
                <div className="mt-4 flex items-center text-sm text-gray-500">
                    {trend === 'up' && <span className="text-green-400 mr-2">â</span>}
                    {trend === 'down' && <span className="text-red-400 mr-2">â</span>}
                    {description}
                </div>
            )}
        </div>
    );
};
