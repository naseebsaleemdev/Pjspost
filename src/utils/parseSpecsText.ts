import { CarPostData } from '../types/post';

export function parseVehicleSpecsText(rawText: string): Partial<CarPostData> {
  const result: Partial<CarPostData> = {};
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let make = '';
  let model = '';
  let year = '';
  let fuel = '';

  for (const line of lines) {
    // Key : Value pairs
    const kvMatch = line.match(/^([A-Za-z\s/_-]+?)\s*:\s*(.+)$/);
    if (kvMatch) {
      const key = kvMatch[1].trim().toLowerCase();
      const val = kvMatch[2].trim();

      if (key === 'make' || key === 'brand') {
        make = val;
      } else if (key === 'model') {
        model = val;
      } else if (key === 'year') {
        year = val;
        result.carYear = val;
      } else if (key.includes('mileage') || key === 'odo' || key === 'odometer') {
        result.spec1Value = val;
      } else if (key.includes('engine')) {
        result.spec2Value = val;
      } else if (key.includes('fuel')) {
        fuel = val;
        result.spec3Value = val;
      } else if (key.includes('trans')) {
        const lower = val.toLowerCase();
        if (lower === 'at' || lower === 'auto') {
          result.spec4Value = 'Automatic';
        } else if (lower === 'mt') {
          result.spec4Value = 'Manual';
        } else {
          result.spec4Value = val;
        }
      } else if (key.includes('steer') || key.includes('stree')) {
        result.steering = val;
      } else if (key.includes('color') || key.includes('colour')) {
        result.color = val;
      } else if (key.includes('seat')) {
        result.seats = val;
      } else if (key.includes('price')) {
        const priceMatch = val.match(/\$?\s*([\d,]+(?:\.\d+)?)/);
        if (priceMatch) result.priceAmount = priceMatch[1];
      } else if (key.includes('arrival') || key.includes('eta') || key === 'date') {
        result.arrivalDate = val;
      } else if (key.includes('port')) {
        result.arrivalLine1 = val.toLowerCase().includes('arriving') ? val : `Arriving ${val}`;
      }
      continue;
    }

    // Free-form price line e.g. "The C&F price is US $13,750 landed"
    const cnfPriceMatch = line.match(/(?:US\s*)?\$\s*([\d,]+(?:\.\d+)?)/i);
    if (cnfPriceMatch && !result.priceAmount) {
      result.priceAmount = cnfPriceMatch[1];
    }
  }

  const titleParts = [make, model, year].map((s) => s.trim()).filter(Boolean);
  if (titleParts.length > 0) {
    result.carTitleMain = titleParts.join(' ').toUpperCase();
  }

  if (fuel && fuel.toLowerCase().includes('hybrid')) {
    result.carTitleHighlight = 'HYBRID';
  }

  return result;
}
