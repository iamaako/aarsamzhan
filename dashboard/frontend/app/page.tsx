
"use client";
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { StatsCard } from '@/components/StatsCard';
import { AnomalyChart } from '@/components/AnomalyChart';
import { SaturationChart } from '@/components/SaturationChart';
import { TrendChart } from '@/components/TrendChart';
import { PredictionCard } from '@/components/PredictionCard';
import { FileUpload } from '@/components/FileUpload';
import { Users, RefreshCw, AlertTriangle, Activity, Database, Calendar, TrendingUp } from 'lucide-react';

import { API_URL, getAuthHeaders } from '@/lib/api';

// const API_URL = 'http://127.0.0.1:5000/api'; // Removed hardcode


export default function Dashboard() {
  const [dataLoaded, setDataLoaded] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [saturation, setSaturation] = useState<any[]>([]);
  const [trends, setTrends] = useState<any[]>([]);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Pass headers to check status for specific session
    axios.get(`${API_URL}/status`, { headers: getAuthHeaders() })
      .then(res => {
        if (res.data.enrolment_loaded) {
          fetchDashboardData();
        }
      })
      .catch(err => console.log("Backend offline"));
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const headers = { headers: getAuthHeaders() };
      const [statsRes, anomaliesRes, saturationRes, trensRes, predRes] = await Promise.all([
        axios.get(`${API_URL}/stats`, headers),
        axios.get(`${API_URL}/anomalies/adult-enrolment`, headers),
        axios.get(`${API_URL}/saturation`, headers),
        axios.get(`${API_URL}/trends/seasonality`, headers),
        axios.get(`${API_URL}/predictions/migration`, headers)
      ]);

      setStats(statsRes.data);
      setAnomalies(anomaliesRes.data);
      setSaturation(saturationRes.data);
      setTrends(trensRes.data);
      setPredictions(predRes.data);
      setDataLoaded(true);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!dataLoaded) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col p-8">
        <div className="mb-4">
          <div className="flex items-center space-x-3 mb-2">
            <div className="h-8 w-1 bg-gradient-to-b from-blue-400 to-purple-600 rounded-full"></div>
            <h1 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">
              UIDAI ANALYTICS PLATFORM
            </h1>
          </div>
        </div>
        <FileUpload onComplete={fetchDashboardData} />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          Loading Analytics...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="flex justify-between items-start mb-10">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <div className="h-8 w-1 bg-gradient-to-b from-blue-400 to-purple-600 rounded-full"></div>
            <h1 className="text-4xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">
              DATA REPORT <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded ml-2 align-middle">v2.0 LIVE</span>
            </h1>
          </div>
          <p className="text-gray-400">Analysis generated from uploaded datasets.</p>
        </div>
        <button
          onClick={async () => {
            try {
              await axios.post(`${API_URL}/reset`, {}, { headers: getAuthHeaders() });
              window.location.reload();
            } catch (e) {
              console.error("Reset failed", e);
              window.location.reload();
            }
          }}
          className="flex items-center space-x-2 bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg text-sm transition-colors"
        >
          <Database size={16} /><span>Reset & Upload New</span>
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard title="Total Enrolments" value={stats?.total_enrolments?.toLocaleString()} icon={Users} color="blue" />
        <StatsCard title="Total Updates" value={stats?.total_updates?.toLocaleString()} icon={RefreshCw} color="green" trend="up" />
        <StatsCard title="Critical Anomalies" value={stats?.potential_anomalies_detected} icon={AlertTriangle} color="red" />
        <StatsCard title="Active Districts" value={stats?.total_districts_monitored} icon={Activity} color="purple" />
      </div>

      {/* New Features Row: Trends & Predictions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center">
              <Calendar className="mr-2 text-blue-400" size={20} />
              School Season Trends (5-17 Age)
            </h2>
          </div>
          <TrendChart data={trends} />
        </div>
        <div className="lg:col-span-1">
          <PredictionCard data={predictions} />
        </div>
      </div>

      {/* Anomalies & Saturation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center">
              <AlertTriangle className="mr-2 text-red-500" size={20} />
              Anomaly Detection
            </h2>
            <span className="text-xs bg-red-500/10 text-red-400 px-2 py-1 rounded border border-red-500/20">High Risk</span>
          </div>
          {anomalies.length > 0 ? <AnomalyChart data={anomalies} /> : <div className="text-gray-500">No Anomalies</div>}
        </div>

        <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center">
              <Activity className="mr-2 text-blue-500" size={20} />
              Saturation & Usage Map
            </h2>
          </div>
          {saturation.length > 0 ? <SaturationChart data={saturation} /> : <div className="text-gray-500 text-center pt-20">Upload Demographic data to see map</div>}
        </div>
      </div>
    </div>
  );
}
