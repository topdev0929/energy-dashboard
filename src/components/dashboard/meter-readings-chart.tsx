import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MeterReading } from "@/types/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { format, parseISO } from "date-fns";
import { useState } from "react";

interface MeterReadingsChartProps {
  readings: MeterReading[];
  isLoading?: boolean;
}

const COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
];

export function MeterReadingsChart({
  readings,
  isLoading,
}: MeterReadingsChartProps) {
  const [selectedUnits, setSelectedUnits] = useState<string[]>([]);

  const readingsByUnit = readings.reduce((acc, reading) => {
    const unit = reading.unit || "UNKNOWN";
    if (!acc[unit]) {
      acc[unit] = [];
    }
    acc[unit].push(reading);
    return acc;
  }, {} as Record<string, MeterReading[]>);

  const allUnits = Object.keys(readingsByUnit);

  if (selectedUnits.length === 0 && allUnits.length > 0) {
    setSelectedUnits(allUnits.slice(0, 3));
  }

  const allTimestamps = new Set<string>();
  Object.values(readingsByUnit).forEach((unitReadings) => {
    unitReadings.forEach((reading) => allTimestamps.add(reading.timestamp));
  });

  const sortedTimestamps = Array.from(allTimestamps)
    .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
    .slice(-50);

  const chartData = sortedTimestamps.map((timestamp) => {
    const dataPoint: any = {
      date: timestamp,
      formattedDate: format(parseISO(timestamp), "MMM dd HH:mm"),
    };

    selectedUnits.forEach((unit) => {
      const unitReading = readingsByUnit[unit]?.find(
        (r) => r.timestamp === timestamp
      );
      dataPoint[unit] = unitReading?.value || null;
    });

    return dataPoint;
  });

  if (isLoading) {
    return (
      <Card className="border-0 bg-gradient-to-br from-card to-card/50 shadow-soft">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Meter Readings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">
              Loading readings...
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 bg-gradient-to-br from-card to-card/50 shadow-soft">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Meter Readings</CardTitle>
        <p className="text-sm text-muted-foreground">
          Energy consumption over time (last 50 readings)
        </p>

        {/* Unit Selection */}
        {allUnits.length > 0 && (
          <div className="mt-4">
            <div className="text-sm font-medium mb-2">Reading Types:</div>
            <div className="flex flex-wrap gap-2">
              {allUnits.map((unit, index) => (
                <button
                  key={unit}
                  onClick={() => {
                    if (selectedUnits.includes(unit)) {
                      setSelectedUnits(selectedUnits.filter((u) => u !== unit));
                    } else {
                      setSelectedUnits([...selectedUnits, unit]);
                    }
                  }}
                  className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                    selectedUnits.includes(unit)
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-muted-foreground border-border hover:bg-muted"
                  }`}
                  style={{
                    borderColor: selectedUnits.includes(unit)
                      ? COLORS[index % COLORS.length]
                      : undefined,
                    backgroundColor: selectedUnits.includes(unit)
                      ? COLORS[index % COLORS.length]
                      : undefined,
                    color: selectedUnits.includes(unit) ? "white" : undefined,
                  }}
                >
                  {unit}
                </button>
              ))}
            </div>
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis
                dataKey="formattedDate"
                fontSize={12}
                tick={{ fill: "hsl(var(--muted-foreground))" }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis
                fontSize={12}
                tick={{ fill: "hsl(var(--muted-foreground))" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
                labelFormatter={(value) => `Date: ${value}`}
                formatter={(value: number, name: string) => [
                  value ? value.toLocaleString() : "N/A",
                  name,
                ]}
              />
              <Legend />
              {selectedUnits.map((unit, index) => (
                <Line
                  key={unit}
                  type="monotone"
                  dataKey={unit}
                  stroke={COLORS[index % COLORS.length]}
                  strokeWidth={2}
                  dot={{ fill: COLORS[index % COLORS.length], strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: COLORS[index % COLORS.length] }}
                  connectNulls={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
