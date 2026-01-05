
"use client";
import React from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';

interface TrendData {
    month: string;
    student_enrolment: number;
}

export const TrendChart = ({ data }: { data: TrendData[] }) => {
    return (
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id="colorEnrol" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <XAxis dataKey="month" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#1f2937',
                            borderColor: '#374151',
                            color: '#e5e7eb'
                        }}
                    />
                    <Area
                        type="monotone"
                        dataKey="student_enrolment"
                        stroke="#8884d8"
                        fillOpacity={1}
                        fill="url(#colorEnrol)"
                        name="Student Updates (5-17)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};
