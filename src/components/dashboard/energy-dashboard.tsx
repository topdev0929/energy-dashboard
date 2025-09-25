import { useQuery } from "@tanstack/react-query";
import { fetchMeterReadings, fetchBills } from "@/services/api";
import { StatsCard } from "@/components/ui/stats-card";
import { MeterReadingsChart } from "./meter-readings-chart";
import { BillsOverview } from "./bills-overview";
import { format, parseISO } from "date-fns";

export function EnergyDashboard() {
  const {
    data: readings = [],
    isLoading: readingsLoading,
    error: readingsError,
  } = useQuery({
    queryKey: ["meter-readings"],
    queryFn: fetchMeterReadings,
    refetchInterval: 5 * 60 * 1000,
  });

  const {
    data: bills = [],
    isLoading: billsLoading,
    error: billsError,
  } = useQuery({
    queryKey: ["bills"],
    queryFn: fetchBills,
    refetchInterval: 10 * 60 * 1000,
  });

  // Calculate stats
  const latestReading =
    readings.length > 0 ? readings[readings.length - 1] : null;
  const totalBillAmount = bills.reduce(
    (sum, bill) => sum + (bill.amount || 0),
    0
  );
  const latestBill =
    bills.length > 0
      ? bills.sort(
          (a, b) =>
            new Date(b.period_end).getTime() - new Date(a.period_end).getTime()
        )[0]
      : null;

  // Calculate bill variance stats
  const billsWithVariances = bills.filter(
    (bill) => bill.variances && bill.variances.length > 0
  );
  const averageVariance =
    billsWithVariances.length > 0
      ? billsWithVariances.reduce((sum, bill) => {
          const totalVariance = bill.variances?.find(
            (v) => v.category === "total"
          );
          return sum + (totalVariance?.percentVariance || 0);
        }, 0) / billsWithVariances.length
      : 0;

  // Calculate average demand
  const averageDemand =
    bills.length > 0
      ? bills.reduce((sum, bill) => sum + (bill.demand || 0), 0) / bills.length
      : 0;

  // Calculate trend
  const previousReading =
    readings.length > 1 ? readings[readings.length - 2] : null;
  const usageTrend =
    latestReading && previousReading
      ? ((latestReading.value - previousReading.value) /
          previousReading.value) *
        100
      : 0;

  // Group readings by unit type
  const readingsByUnit = readings.reduce((acc, reading) => {
    const unit = reading.unit || "UNKNOWN";
    if (!acc[unit]) {
      acc[unit] = [];
    }
    acc[unit].push(reading);
    return acc;
  }, {} as Record<string, typeof readings>);

  // Calculate total readings by unit
  const totalReadingsByUnit = Object.entries(readingsByUnit).map(
    ([unit, unitReadings]) => ({
      unit,
      count: unitReadings.length,
      latest: unitReadings[unitReadings.length - 1],
    })
  );

  // Get the most recent reading for each unit type
  const latestReadingsByUnit = totalReadingsByUnit.map(({ unit, latest }) => ({
    unit,
    value: latest?.value || 0,
    timestamp: latest?.timestamp || "",
    quality: latest?.quality || "unknown",
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <div className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Energy Dashboard
              </h1>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Error States */}
        {(readingsError || billsError) && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-destructive font-medium">Error loading data</p>
            <p className="text-sm text-destructive/80 mt-1">
              {readingsError?.message || billsError?.message}
            </p>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Latest Reading"
            value={
              latestReading ? `${latestReading.value.toLocaleString()}` : "—"
            }
            subtitle={
              latestReading
                ? `${latestReading.unit || "kWh"} • ${format(
                    parseISO(latestReading.timestamp),
                    "MMM dd"
                  )}`
                : "No data"
            }
            trend={
              usageTrend
                ? {
                    value: Math.round(usageTrend),
                    isPositive: usageTrend > 0,
                  }
                : undefined
            }
          />

          <StatsCard
            title="Latest Bill"
            value={latestBill ? `$${latestBill.amount?.toLocaleString()}` : "—"}
            subtitle={
              latestBill
                ? format(parseISO(latestBill.period_end), "MMM yyyy")
                : "No data"
            }
            trend={
              latestBill?.variances?.find((v) => v.category === "total")
                ? {
                    value: Math.round(
                      Math.abs(
                        (latestBill.variances?.find(
                          (v) => v.category === "total"
                        )?.percentVariance || 0) * 100
                      )
                    ),
                    isPositive:
                      (latestBill.variances?.find((v) => v.category === "total")
                        ?.percentVariance || 0) > 0,
                  }
                : undefined
            }
          />

          <StatsCard
            title="Average Demand"
            value={averageDemand > 0 ? `${averageDemand.toFixed(1)} kW` : "—"}
            subtitle={`${bills.length} bills analyzed`}
          />

          <StatsCard
            title="Data Points"
            value={readings.length.toLocaleString()}
            subtitle={`${Object.keys(readingsByUnit).length} reading types`}
          />
        </div>

        {/* Reading Types Overview */}
        {Object.keys(readingsByUnit).length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Reading Types</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {latestReadingsByUnit.map(
                ({ unit, value, timestamp, quality }) => (
                  <div key={unit} className="bg-card/50 border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-muted-foreground">
                        {unit}
                      </span>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          quality === "actual"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {quality}
                      </span>
                    </div>
                    <div className="text-2xl font-bold">
                      {value.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {timestamp
                        ? format(parseISO(timestamp), "MMM dd, HH:mm")
                        : "No timestamp"}
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        )}

        {/* Bill Variance Insights */}
        {billsWithVariances.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">
              Bill Variance Insights
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-card/50 border rounded-lg p-4">
                <div className="text-sm font-medium text-muted-foreground mb-2">
                  Average Variance
                </div>
                <div
                  className={`text-2xl font-bold ${
                    averageVariance > 0 ? "text-red-600" : "text-green-600"
                  }`}
                >
                  {Math.abs(averageVariance * 100).toFixed(1)}%
                </div>
                <div className="text-xs text-muted-foreground">
                  {averageVariance > 0 ? "Increase" : "Decrease"} from baseline
                </div>
              </div>

              <div className="bg-card/50 border rounded-lg p-4">
                <div className="text-sm font-medium text-muted-foreground mb-2">
                  Bills Analyzed
                </div>
                <div className="text-2xl font-bold">
                  {billsWithVariances.length}
                </div>
                <div className="text-xs text-muted-foreground">
                  With variance data
                </div>
              </div>

              <div className="bg-card/50 border rounded-lg p-4">
                <div className="text-sm font-medium text-muted-foreground mb-2">
                  Total Cost Impact
                </div>
                <div className="text-2xl font-bold">
                  $
                  {Math.abs(
                    billsWithVariances.reduce((sum, bill) => {
                      const totalVariance = bill.variances?.find(
                        (v) => v.category === "total"
                      );
                      return sum + (totalVariance?.absoluteVariance || 0);
                    }, 0)
                  ).toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground">
                  Variance from baseline
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Charts and Data */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <MeterReadingsChart
              readings={readings}
              isLoading={readingsLoading}
            />
          </div>

          <div className="lg:col-span-1">
            <BillsOverview bills={bills} isLoading={billsLoading} />
          </div>
        </div>
      </div>
    </div>
  );
}
