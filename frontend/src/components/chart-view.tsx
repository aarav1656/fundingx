'use client';

import React, { useEffect, useRef } from 'react';
import { createChart, ColorType, IChartApi, ISeriesApi, LineData, UTCTimestamp, AreaSeries } from 'lightweight-charts';
import { useFundingXStore } from '@/lib/store';
import { formatFundingRate } from '@/lib/extended-api';

export function ChartView() {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const areaSeriesRef = useRef<ISeriesApi<'Area'> | null>(null);
    const { selectedMarket } = useFundingXStore();
    const [mounted, setMounted] = React.useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!mounted || !chartContainerRef.current) return;

        const container = chartContainerRef.current;

        const chart = createChart(container, {
            layout: {
                background: { type: ColorType.Solid, color: 'transparent' },
                textColor: '#52525b',
                fontFamily: 'Inter, sans-serif',
            },
            grid: {
                vertLines: { color: 'rgba(26, 26, 31, 0.5)' },
                horzLines: { color: 'rgba(26, 26, 31, 1)' },
            },
            width: container.clientWidth || 800,
            height: container.clientHeight || 400,
            timeScale: {
                borderColor: '#1a1a1f',
                timeVisible: true,
                secondsVisible: false,
            },
            rightPriceScale: {
                borderColor: '#1a1a1f',
                scaleMargins: {
                    top: 0.2,
                    bottom: 0.1,
                },
            },
            crosshair: {
                vertLine: {
                    color: '#3f3f46',
                    width: 1,
                    style: 3,
                },
                horzLine: {
                    color: '#3f3f46',
                    width: 1,
                    style: 3,
                },
            },
            handleScroll: true,
            handleScale: true,
        });

        const series = chart.addSeries(AreaSeries, {
            lineColor: '#10b981',
            topColor: 'rgba(16, 185, 129, 0.2)',
            bottomColor: 'rgba(16, 185, 129, 0.0)',
            lineWidth: 2,
            priceFormat: {
                type: 'price',
                precision: 6,
                minMove: 0.000001,
            },
        });

        // Mock initial data
        const data: LineData[] = [];
        const now = Math.floor(Date.now() / 1000) as UTCTimestamp;
        for (let i = 0; i < 200; i++) {
            const time = (now - (200 - i) * 3600) as UTCTimestamp;
            const sinVal = Math.sin(i / 15) * 0.0001;
            const noise = (Math.random() - 0.5) * 0.00005;
            const value = 0.0001 + sinVal + noise;
            data.push({ time, value });
        }

        series.setData(data);

        series.createPriceLine({
            price: 0,
            color: '#27272a',
            lineWidth: 1,
            lineStyle: 2,
            axisLabelVisible: true,
            title: '0.00',
        });

        chartRef.current = chart;
        areaSeriesRef.current = series;

        const resizeObserver = new ResizeObserver(entries => {
            if (entries.length === 0 || !chartRef.current) return;
            const { width, height } = entries[0].contentRect;
            chartRef.current.applyOptions({ width, height });
        });

        resizeObserver.observe(container);

        return () => {
            resizeObserver.disconnect();
            chart.remove();
        };
    }, [mounted]);

    useEffect(() => {
        if (!mounted || !selectedMarket || !areaSeriesRef.current) return;

        const rate = parseFloat(selectedMarket.fundingRate.toString());
        const isPositive = rate >= 0;

        areaSeriesRef.current.applyOptions({
            lineColor: isPositive ? '#10b981' : '#ef4444',
            topColor: isPositive ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)',
            bottomColor: isPositive ? 'rgba(16, 185, 129, 0.0)' : 'rgba(239, 68, 68, 0.0)',
        });

    }, [selectedMarket]);

    if (!mounted) return <div className="w-full h-full bg-[#050505]" />;

    const marketFundingRate = selectedMarket ? parseFloat(selectedMarket.fundingRate.toString()) : 0;

    return (
        <div className="w-full h-full flex flex-col bg-[#050505] p-2 relative overflow-hidden">
            <div className="absolute top-4 left-6 z-10 flex gap-12 select-none text-glow">
                <div className="flex flex-col">
                    <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter mb-1">Funding Velocity</div>
                    <div className={`text-xl font-mono font-bold tracking-tight ${marketFundingRate >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {selectedMarket ? formatFundingRate(marketFundingRate) : '---'}
                        <span className="ml-1 opacity-50 font-normal">/ hr</span>
                    </div>
                </div>
                <div className="flex flex-col">
                    <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter mb-1">Mark Delta</div>
                    <div className="text-sm font-mono text-zinc-300 font-bold">
                        {selectedMarket ? (marketFundingRate * 0.1).toFixed(6) : '---'}
                    </div>
                </div>
            </div>

            {/* Glowing Background Effect */}
            <div className={`absolute top-0 right-0 w-64 h-64 blur-[120px] rounded-full opacity-10 pointer-events-none ${marketFundingRate >= 0 ? 'bg-emerald-500 shadow-glow' : 'bg-red-500'}`} />

            <div className="flex-1 mt-10 relative z-0" ref={chartContainerRef} />
        </div>
    );
}
