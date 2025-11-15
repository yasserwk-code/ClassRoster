import React, { useMemo, useState, useRef } from 'react';
import { DailyRecord, AttendanceStatus } from '../types';

interface TrendChartProps {
    records: DailyRecord[];
}

interface DataPoint {
    date: string;
    present: number;
    late: number;
    absent: number;
    total: number;
}

const TrendChart: React.FC<TrendChartProps> = ({ records }) => {
    const [tooltip, setTooltip] = useState<{ x: number; y: number; data: DataPoint } | null>(null);
    const svgRef = useRef<SVGSVGElement>(null);

    const data = useMemo<DataPoint[]>(() => {
        return records
            .map(record => {
                let present = 0, late = 0, absent = 0;
                const studentIds = Object.keys(record.records);
                const total = studentIds.length;

                if (total === 0) return null;

                studentIds.forEach(id => {
                    const status = record.records[id]?.attendance;
                    if (status === AttendanceStatus.Present) present++;
                    else if (status === AttendanceStatus.Late) late++;
                    else if (status === AttendanceStatus.Absent) absent++;
                });

                return {
                    date: record.date,
                    present: (present / total) * 100,
                    late: (late / total) * 100,
                    absent: (absent / total) * 100,
                    total,
                };
            })
            .filter((d): d is DataPoint => d !== null)
            .sort((a, b) => a.date.localeCompare(b.date));
    }, [records]);

    if (data.length < 2) {
        return <div className="text-center py-8 text-gray-500 dark:text-gray-400">Not enough data to display a trend.</div>;
    }

    const width = 600;
    const height = 250;
    const margin = { top: 20, right: 20, bottom: 40, left: 40 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const xScale = (index: number) => margin.left + (index / (data.length - 1)) * innerWidth;
    const yScale = (value: number) => margin.top + innerHeight - (value / 100) * innerHeight;

    const createPath = (key: 'present' | 'late' | 'absent') => {
        return data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(d[key])}`).join(' ');
    };
    
    const handleMouseMove = (event: React.MouseEvent<SVGSVGElement>) => {
        if (!svgRef.current) return;
        const rect = svgRef.current.getBoundingClientRect();
        const x = event.clientX - rect.left;

        const index = Math.round(((x - margin.left) / innerWidth) * (data.length - 1));

        if (index >= 0 && index < data.length) {
            const point = data[index];
            setTooltip({
                x: xScale(index),
                y: event.clientY - rect.top, // Use mouse Y for tooltip positioning
                data: point,
            });
        }
    };
    
    const handleMouseLeave = () => {
        setTooltip(null);
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    }

    return (
        <div className="relative">
            <svg ref={svgRef} width="100%" viewBox={`0 0 ${width} ${height}`} onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave} className="cursor-crosshair">
                {/* Y Axis */}
                <g className="text-xs text-gray-400 dark:text-gray-500 select-none">
                    {[0, 25, 50, 75, 100].map(val => (
                        <g key={val} transform={`translate(0, ${yScale(val)})`}>
                            <line x1={margin.left} x2={width - margin.right} stroke="currentColor" strokeDasharray="2,2" className="text-gray-200 dark:text-gray-700" />
                            <text x={margin.left - 8} y="4" textAnchor="end">{val}%</text>
                        </g>
                    ))}
                </g>
                
                {/* X Axis */}
                <g className="text-xs text-gray-400 dark:text-gray-500 select-none">
                    {data.map((d, i) => {
                        if (data.length <= 1) return null;
                        const tickInterval = data.length > 10 ? Math.floor(data.length / 7) : 1;
                        if (i % tickInterval !== 0 && i !== data.length -1) return null;
                        return (
                           <text key={d.date} x={xScale(i)} y={height - margin.bottom + 15} textAnchor="middle">
                               {formatDate(d.date)}
                           </text>
                        )
                    })}
                </g>

                {/* Lines */}
                <path d={createPath('present')} fill="none" stroke="#22c55e" strokeWidth="2" />
                <path d={createPath('late')} fill="none" stroke="#f59e0b" strokeWidth="2" />
                <path d={createPath('absent')} fill="none" stroke="#ef4444" strokeWidth="2" />

                {/* Hover Indicator */}
                {tooltip && (
                    <g className="pointer-events-none">
                        <line x1={tooltip.x} y1={margin.top} x2={tooltip.x} y2={height - margin.bottom} stroke="#6366f1" strokeWidth="1" strokeDasharray="3,3" />
                        <circle cx={tooltip.x} cy={yScale(tooltip.data.present)} r="4" fill="#22c55e" stroke="white" strokeWidth="2" />
                        <circle cx={tooltip.x} cy={yScale(tooltip.data.late)} r="4" fill="#f59e0b" stroke="white" strokeWidth="2" />
                        <circle cx={tooltip.x} cy={yScale(tooltip.data.absent)} r="4" fill="#ef4444" stroke="white" strokeWidth="2" />
                    </g>
                )}
            </svg>
            
            {/* Legend */}
            <div className="flex justify-center items-center flex-wrap gap-4 mt-2 text-xs text-gray-600 dark:text-gray-300">
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-green-500 rounded-sm"></div><span>Present</span></div>
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-yellow-500 rounded-sm"></div><span>Late</span></div>
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-red-500 rounded-sm"></div><span>Absent</span></div>
            </div>

            {/* Tooltip */}
            {tooltip && (
                <div
                    className="absolute bg-gray-900/80 text-white text-xs rounded-lg p-2 shadow-lg pointer-events-none backdrop-blur-sm"
                    style={{
                        left: tooltip.x > width / 2 ? tooltip.x - 120 : tooltip.x + 15,
                        top: margin.top,
                    }}
                >
                    <p className="font-bold mb-1">{formatDate(tooltip.data.date)}</p>
                    <p><span className="text-green-400 font-semibold">Present:</span> {tooltip.data.present.toFixed(1)}%</p>
                    <p><span className="text-yellow-400 font-semibold">Late:</span> {tooltip.data.late.toFixed(1)}%</p>
                    <p><span className="text-red-400 font-semibold">Absent:</span> {tooltip.data.absent.toFixed(1)}%</p>
                </div>
            )}
        </div>
    );
};

export default TrendChart;
