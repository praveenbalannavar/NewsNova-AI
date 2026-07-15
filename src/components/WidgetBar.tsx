/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Cloud, Sun, CloudRain, Shield, TrendingUp, TrendingDown, Clock, Activity } from 'lucide-react';
import { WeatherInfo, StockTicker, CricketMatch } from '../types';

export default function WidgetBar() {
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [stocks, setStocks] = useState<StockTicker[]>([]);
  const [cricket, setCricket] = useState<CricketMatch[]>([]);
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    // Update local clock
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' ' + now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);

    // Fetch widget data
    const fetchWidgets = async () => {
      try {
        const [weatherRes, stocksRes, cricketRes] = await Promise.all([
          fetch('/api/widgets/weather'),
          fetch('/api/widgets/stocks'),
          fetch('/api/widgets/cricket')
        ]);
        if (weatherRes.ok) setWeather(await weatherRes.json());
        if (stocksRes.ok) setStocks(await stocksRes.json());
        if (cricketRes.ok) setCricket(await cricketRes.json());
      } catch (err) {
        console.error('Failed to load widgets:', err);
      }
    };
    fetchWidgets();

    return () => clearInterval(timer);
  }, []);

  const getWeatherIcon = (cond: string) => {
    const c = cond.toLowerCase();
    if (c.includes('cloud')) return <Cloud className="h-4 w-4 text-slate-400" id="weather-cloud-icon" />;
    if (c.includes('rain')) return <CloudRain className="h-4 w-4 text-blue-400" id="weather-rain-icon" />;
    return <Sun className="h-4 w-4 text-amber-500 animate-spin-slow" id="weather-sun-icon" />;
  };

  return (
    <div className="border-b border-slate-100 dark:border-white/10 bg-slate-50/50 dark:bg-[#0A0A0A] backdrop-blur-sm text-xs py-2 px-4 transition-colors" id="top-widget-bar">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3 overflow-hidden">
        
        {/* Market Stocks Ticker */}
        <div className="flex items-center gap-2 overflow-hidden flex-1" id="stocks-ticker-section">
          <span className="font-mono font-semibold text-slate-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-1 shrink-0">
            <Activity className="h-3.5 w-3.5 text-emerald-500 animate-pulse" /> Stocks:
          </span>
          <div className="relative flex overflow-x-auto scrollbar-none gap-4 py-0.5" id="stocks-scroll-container">
            {stocks.map((stock) => (
              <div key={stock.symbol} className="flex items-center gap-1.5 shrink-0 bg-white dark:bg-[#0F0F10] px-2 py-0.5 rounded border border-slate-100 dark:border-white/5 shadow-xs transition-transform hover:scale-102" id={`stock-${stock.symbol}`}>
                <span className="font-medium text-slate-700 dark:text-gray-200">{stock.symbol}</span>
                <span className="font-mono text-slate-500 dark:text-gray-400">₹{stock.price.toFixed(2)}</span>
                <span className={`flex items-center font-mono font-medium ${stock.change >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {stock.change >= 0 ? <TrendingUp className="h-3 w-3 mr-0.5" /> : <TrendingDown className="h-3 w-3 mr-0.5" />}
                  {stock.changePercent.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Clock, Weather, Cricket Match */}
        <div className="flex flex-wrap items-center justify-end gap-4 text-slate-600 dark:text-gray-300 border-t md:border-t-0 border-slate-100 dark:border-white/10 pt-2 md:pt-0" id="widget-right-section">
          {/* Cricket Scoreboard widget */}
          {cricket.length > 0 && (
            <div className="flex items-center gap-2 bg-rose-50/80 dark:bg-[#0F0F10] text-rose-800 dark:text-rose-400 px-2.5 py-1 rounded border border-rose-100/50 dark:border-white/5 font-medium max-w-xs truncate" id="live-match-ticker">
              <span className="animate-pulse flex h-2 w-2 rounded-full bg-rose-500 shrink-0"></span>
              <span className="font-bold text-[10px] tracking-wider uppercase shrink-0">LIVE CRICKET:</span>
              <span className="truncate text-[11px] font-mono">
                {cricket[0].team1} vs {cricket[0].team2} | {cricket[0].score2 ? cricket[0].score2 : cricket[0].score1}
              </span>
            </div>
          )}

          {/* Weather Details */}
          {weather && (
            <div className="flex items-center gap-1.5 border-r border-slate-200 dark:border-white/10 pr-4" id="weather-widget">
              {getWeatherIcon(weather.condition)}
              <span className="font-medium text-slate-800 dark:text-gray-200">{weather.city}</span>
              <span className="font-mono bg-slate-200/50 dark:bg-[#0F0F10] px-1 rounded text-slate-700 dark:text-gray-300 font-bold">{weather.temp}°C</span>
              <span className="text-slate-400 dark:text-gray-500 hidden sm:inline">{weather.condition}</span>
            </div>
          )}

          {/* Clock Widget */}
          <div className="flex items-center gap-1.5 font-mono text-slate-500 dark:text-gray-400" id="clock-widget">
            <Clock className="h-3.5 w-3.5" />
            <span className="font-semibold text-slate-700 dark:text-gray-300">{time}</span>
          </div>
        </div>

      </div>
    </div>
  );
}
