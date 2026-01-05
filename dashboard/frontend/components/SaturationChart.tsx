
"use client";
import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ZAxis, CartesianGrid } from 'recharts';

interface SaturationData {
    state: string;
    district: string;
    new_enrolments: number;
    updates: number;
}

export const SaturationChart = ({ data }: { data: SaturationData[] }) => {
    return (
        <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis
                        type="number"
                        dataKey="new_enrolments"
                        name="New Enrolments"
                        stroke="#9ca3af"
                        label={{ value: 'New Enrolments (Expansion)', position: 'bottom', offset: 0, fill: '#6b7280' }}
                    />
                    <YAxis
                        type="number"
                        dataKey="updates"
                        name="Updates"
                        stroke="#9ca3af"
                        label={{ value: 'Updates (Maintenance)', angle: -90, position: 'left', fill: '#6b7280' }}
                    />
                    <Tooltip
                        cursor={{ strokeDasharray: '3 3' }}
                        content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                                const data = payload[0].payload;
                                return (
                                    <div className="bg-gray-800 border border-gray-700 p-3 rounded shadow-lg text-white">
                                        <p className="font-bold">{data.district}, {data.state}</p>
                                        <p className="text-sm text-blue-300">New: {data.new_enrolments}</p>
                                        <p className="text-sm text-green-300">Updates: {data.updates}</p>
                                    </div>
                                );
                            }
                            return null;
                        }}
                    />
                    <Scatter name="Districts" data={data} fill="#8884d8">
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.new_enrolments > 2000 ? '#ef4444' : '#10b981'} />
                        ))}
                    </Scatter>
                </ScatterChart>
            </ResponsiveContainer>
        </div>
    );
};
