export interface MeterReadingData {
  id: string;
  type: string;
  attributes: {
    "daily-gas": boolean;
    "is-approx": boolean;
    readings: {
      ccf: Record<string, number>;
      kw: Record<string, number>;
      mlb: Record<string, number>;
      therms: Record<string, number>;
    };
  };
  relationships: {
    service: {
      data: {
        id: string;
        type: string;
      };
    };
  };
}

export interface MeterReadingsApiResponse {
  data: MeterReadingData[];
}

export interface MeterReading {
  timestamp: string;
  value: number;
  unit?: string;
  quality?: string;
}

export interface BillVariance {
  absoluteVariance: number;
  category: string;
  percentVariance: number;
}

export interface BaselineBill {
  end: string;
  start: string;
  totalCost: number;
  totalUse: number;
}

export interface BillVariances {
  baselineBill: BaselineBill;
  statusCode: string;
  statusMessage: string;
  variances: BillVariance[];
}

export interface BillData {
  id: string;
  type: string;
  attributes: {
    billVariances: BillVariances;
    cost: number;
    demand: number;
    demandUnit: string;
    end: string;
    genCost: number;
    peakDemand: number;
    start: string;
    tariff: string;
    tndCost: number;
    use: number;
    useUnit: string;
  };
  relationships: {
    utilityService: {
      data: {
        id: string;
        type: string;
      };
    };
  };
}

export interface BillsApiResponse {
  data: BillData[];
}

export interface Bill {
  id: string;
  period_start: string;
  period_end: string;
  amount: number;
  currency?: string;
  status?: string;
  usage?: number;
  usage_unit?: string;
  demand?: number;
  demand_unit?: string;
  peak_demand?: number;
  tariff?: string;
  gen_cost?: number;
  tnd_cost?: number;
  variances?: BillVariance[];
  baseline_bill?: BaselineBill;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  error?: string;
}
