import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bill, BillVariance } from "@/types/api";
import { format, parseISO } from "date-fns";
import {
  DollarSign,
  Calendar,
  Activity,
  TrendingUp,
  TrendingDown,
  Zap,
  Building,
} from "lucide-react";

interface BillsOverviewProps {
  bills: Bill[];
  isLoading?: boolean;
}

const getVarianceInfo = (category: string) => {
  switch (category) {
    case "total":
      return { icon: DollarSign, color: "text-primary" };
    case "demand":
      return { icon: Zap, color: "text-orange-500" };
    case "operational":
      return { icon: Building, color: "text-blue-500" };
    case "weather":
      return { icon: Activity, color: "text-green-500" };
    case "rate":
      return { icon: TrendingUp, color: "text-purple-500" };
    case "calendar":
      return { icon: Calendar, color: "text-gray-500" };
    case "time_of_use":
      return { icon: Activity, color: "text-indigo-500" };
    default:
      return { icon: Activity, color: "text-gray-500" };
  }
};

export function BillsOverview({ bills, isLoading }: BillsOverviewProps) {
  if (isLoading) {
    return (
      <Card className="border-0 bg-gradient-to-br from-card to-card/50 shadow-soft">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Recent Bills</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-32 bg-muted rounded-lg"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const sortedBills = bills
    .sort(
      (a, b) =>
        new Date(b.period_end).getTime() - new Date(a.period_end).getTime()
    )
    .slice(0, 3);

  return (
    <Card className="border-0 bg-gradient-to-br from-card to-card/50 shadow-soft">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Recent Bills</CardTitle>
        <p className="text-sm text-muted-foreground">
          Latest billing information with variance analysis
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {sortedBills.map((bill) => {
            const totalVariance = bill.variances?.find(
              (v) => v.category === "total"
            );
            const isIncrease = (totalVariance?.percentVariance || 0) > 0;

            return (
              <div
                key={bill.id}
                className="p-4 rounded-lg bg-gradient-to-r from-muted/50 to-muted/30 hover:from-muted/70 hover:to-muted/50 transition-all duration-200"
              >
                {/* Bill Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-full bg-primary/10">
                      <DollarSign className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <div className="font-semibold text-lg">
                        ${bill.amount?.toLocaleString() || "N/A"}
                      </div>
                      <div className="text-sm text-muted-foreground flex items-center gap-2">
                        <Calendar className="h-3 w-3" />
                        {format(parseISO(bill.period_start), "MMM dd")} -{" "}
                        {format(parseISO(bill.period_end), "MMM dd, yyyy")}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant={
                        bill.status === "success" ? "default" : "secondary"
                      }
                      className="capitalize"
                    >
                      {bill.status || "pending"}
                    </Badge>
                    {totalVariance && (
                      <div
                        className={`flex items-center gap-1 mt-1 text-xs ${
                          isIncrease ? "text-red-600" : "text-green-600"
                        }`}
                      >
                        {isIncrease ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {Math.abs(totalVariance.percentVariance * 100).toFixed(
                          1
                        )}
                        %
                      </div>
                    )}
                  </div>
                </div>

                {/* Bill Details */}
                <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Activity className="h-3 w-3 text-muted-foreground" />
                    <span className="text-muted-foreground">Usage:</span>
                    <span className="font-medium">
                      {bill.usage?.toLocaleString()} {bill.usage_unit || "kWh"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="h-3 w-3 text-muted-foreground" />
                    <span className="text-muted-foreground">Demand:</span>
                    <span className="font-medium">
                      {bill.demand?.toLocaleString()} {bill.demand_unit || "kW"}
                    </span>
                  </div>
                  {bill.tariff && (
                    <div className="flex items-center gap-2 col-span-2">
                      <Building className="h-3 w-3 text-muted-foreground" />
                      <span className="text-muted-foreground">Tariff:</span>
                      <span className="font-medium">{bill.tariff}</span>
                    </div>
                  )}
                </div>

                {/* Variance Analysis */}
                {bill.variances && bill.variances.length > 0 && (
                  <div className="border-t pt-3">
                    <div className="text-xs font-medium text-muted-foreground mb-2">
                      Variance Analysis
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {bill.variances
                        .filter((v) => v.category !== "total")
                        .slice(0, 4)
                        .map((variance) => {
                          const { icon: Icon, color } = getVarianceInfo(
                            variance.category
                          );
                          const isPositive = variance.percentVariance > 0;

                          return (
                            <div
                              key={variance.category}
                              className="flex items-center justify-between text-xs"
                            >
                              <div className="flex items-center gap-1">
                                <Icon className={`h-3 w-3 ${color}`} />
                                <span className="capitalize">
                                  {variance.category.replace("_", " ")}
                                </span>
                              </div>
                              <div
                                className={`flex items-center gap-1 ${
                                  isPositive ? "text-red-600" : "text-green-600"
                                }`}
                              >
                                {isPositive ? (
                                  <TrendingUp className="h-2 w-2" />
                                ) : (
                                  <TrendingDown className="h-2 w-2" />
                                )}
                                <span>
                                  {Math.abs(
                                    variance.percentVariance * 100
                                  ).toFixed(1)}
                                  %
                                </span>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
