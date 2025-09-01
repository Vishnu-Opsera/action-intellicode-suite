import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './card';

interface ChartProps {
  title: string;
  data: any[];
  type: 'line' | 'bar' | 'pie' | 'area';
  height?: number;
  className?: string;
}

const Chart: React.FC<ChartProps> = ({ title, data, type, height = 200, className = '' }) => {
  const renderChart = () => {
    switch (type) {
      case 'line':
        return (
          <div className="relative h-full w-full">
            <svg className="h-full w-full" viewBox="0 0 400 200">
              {/* Background grid */}
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f3f4f6" strokeWidth="1"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              
              {/* Line chart */}
              <polyline
                fill="none"
                stroke="#3b82f6"
                strokeWidth="2"
                points={data.map((d, i) => `${(i / (data.length - 1)) * 400},${200 - (d.value / 100) * 200}`).join(' ')}
              />
              
              {/* Data points */}
              {data.map((d, i) => (
                <circle
                  key={i}
                  cx={(i / (data.length - 1)) * 400}
                  cy={200 - (d.value / 100) * 200}
                  r="3"
                  fill="#3b82f6"
                />
              ))}
            </svg>
          </div>
        );
      
      case 'bar':
        return (
          <div className="flex items-end justify-between h-full space-x-2">
            {data.map((d, i) => (
              <div key={i} className="flex flex-col items-center flex-1">
                <div 
                  className="bg-blue-500 rounded-t w-full"
                  style={{ height: `${(d.value / Math.max(...data.map(item => item.value))) * 100}%` }}
                />
                <span className="text-xs text-gray-500 mt-1">{d.label}</span>
              </div>
            ))}
          </div>
        );
      
      case 'pie':
        return (
          <div className="flex items-center justify-center h-full">
            <div className="relative w-32 h-32">
              <svg className="w-full h-full" viewBox="0 0 100 100">
                {data.map((d, i) => {
                  const total = data.reduce((sum, item) => sum + item.value, 0);
                  const percentage = (d.value / total) * 100;
                  const startAngle = data.slice(0, i).reduce((sum, item) => sum + (item.value / total) * 360, 0);
                  const endAngle = startAngle + (d.value / total) * 360;
                  
                  const x1 = 50 + 40 * Math.cos(startAngle * Math.PI / 180);
                  const y1 = 50 + 40 * Math.sin(startAngle * Math.PI / 180);
                  const x2 = 50 + 40 * Math.cos(endAngle * Math.PI / 180);
                  const y2 = 50 + 40 * Math.sin(endAngle * Math.PI / 180);
                  
                  const largeArcFlag = percentage > 50 ? 1 : 0;
                  
                  return (
                    <path
                      key={i}
                      d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2} Z`}
                      fill={d.color || '#3b82f6'}
                    />
                  );
                })}
              </svg>
            </div>
          </div>
        );
      
      case 'area':
        return (
          <div className="relative h-full w-full">
            <svg className="h-full w-full" viewBox="0 0 400 200">
              {/* Background grid */}
              <defs>
                <pattern id="grid-area" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f3f4f6" strokeWidth="1"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid-area)" />
              
              {/* Area chart */}
              <path
                fill="url(#areaGradient)"
                d={`M 0,200 ${data.map((d, i) => `L ${(i / (data.length - 1)) * 400},${200 - (d.value / 100) * 200}`).join(' ')} L 400,200 Z`}
              />
              
              <defs>
                <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3"/>
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.1"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
        );
      
      default:
        return <div className="text-center text-gray-500">Chart type not supported</div>;
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ height }} className="w-full">
          {renderChart()}
        </div>
      </CardContent>
    </Card>
  );
};

export default Chart;
