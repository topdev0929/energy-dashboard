import {
  MeterReading,
  Bill,
  MeterReadingsApiResponse,
  MeterReadingData,
  BillsApiResponse,
  BillData,
} from "@/types/api";

const API_TOKEN = "4f981c43-bf28-404c-ba22-461b5979b359";

const transformMeterReadings = (
  apiData: MeterReadingsApiResponse
): MeterReading[] => {
  const readings: MeterReading[] = [];

  apiData.data.forEach((meterData: MeterReadingData) => {
    const { readings: meterReadings } = meterData.attributes;

    Object.entries(meterReadings).forEach(([unit, readingsByTimestamp]) => {
      Object.entries(readingsByTimestamp).forEach(([timestamp, value]) => {
        readings.push({
          timestamp,
          value,
          unit: unit.toUpperCase(),
          quality: meterData.attributes["is-approx"] ? "approximate" : "actual",
        });
      });
    });
  });

  return readings.sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
};

export const fetchMeterReadings = async (): Promise<MeterReading[]> => {
  const response = await fetch(
    "https://snapmeter.com/api/public/meters/2080448990211/readings?start=2023-09-01&end=2025-09-01",
    {
      headers: {
        Authorization: API_TOKEN,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch meter readings: ${response.statusText}`);
  }

  const data = await response.json();

  if (data.data && Array.isArray(data.data)) {
    return transformMeterReadings(data as MeterReadingsApiResponse);
  } else if (Array.isArray(data)) {
    return data;
  } else if (data.readings && Array.isArray(data.readings)) {
    return data.readings;
  }

  return [];
};

const transformBills = (apiData: BillsApiResponse): Bill[] => {
  return apiData.data.map((billData: BillData) => ({
    id: billData.id,
    period_start: billData.attributes.start,
    period_end: billData.attributes.end,
    amount: billData.attributes.cost,
    currency: "USD",
    status: billData.attributes.billVariances.statusCode,
    usage: billData.attributes.use,
    usage_unit: billData.attributes.useUnit,
    demand: billData.attributes.demand,
    demand_unit: billData.attributes.demandUnit,
    peak_demand: billData.attributes.peakDemand,
    tariff: billData.attributes.tariff,
    gen_cost: billData.attributes.genCost,
    tnd_cost: billData.attributes.tndCost,
    variances: billData.attributes.billVariances.variances,
    baseline_bill: billData.attributes.billVariances.baselineBill,
  }));
};

export const fetchBills = async (): Promise<Bill[]> => {
  const response = await fetch(
    "https://snapmeter.com/api/public/services/2080448990210/bills?start=2023-09-01&end=2025-09-01",
    {
      headers: {
        Authorization: API_TOKEN,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch bills: ${response.statusText}`);
  }

  const data = await response.json();

  if (data.data && Array.isArray(data.data)) {
    return transformBills(data as BillsApiResponse);
  } else if (Array.isArray(data)) {
    return data;
  } else if (data.bills && Array.isArray(data.bills)) {
    return data.bills;
  }

  return [];
};
