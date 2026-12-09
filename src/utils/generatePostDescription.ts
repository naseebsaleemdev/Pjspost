import { CarPostData } from '../types/post';

function toTitleCase(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      if (/^[0-9]+$/.test(word)) return word;
      if (word.length <= 2 && /^[A-Z0-9]+$/i.test(word)) {
        return word.toUpperCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

function toHashtagToken(input: string): string {
  return input
    .trim()
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join('');
}

export function extractCarParts(data: CarPostData) {
  const rawMain = data.carTitleMain.trim();
  const rawHighlight = data.carTitleHighlight.trim();

  // Find a 4-digit year either in carYear or inside carTitleMain
  const yearFromMain = rawMain.match(/\b(19\d{2}|20\d{2})\b/)?.[1] || '';
  const year = data.carYear.trim() || yearFromMain;

  const modelWithoutYearRaw = rawMain
    .replace(/\b(19\d{2}|20\d{2})\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const modelBase = toTitleCase(modelWithoutYearRaw || 'Vehicle');
  const highlightTitle = toTitleCase(rawHighlight);

  const carNameWithoutYear = highlightTitle
    ? `${modelBase} ${highlightTitle}`
    : modelBase;

  const carFullHeading = year
    ? `${year} ${carNameWithoutYear}`
    : carNameWithoutYear;

  return {
    year,
    modelBase,
    highlightTitle,
    carNameWithoutYear,
    carFullHeading,
  };
}

export function generatePostDescription(data: CarPostData): string {
  const { year, modelBase, highlightTitle, carNameWithoutYear, carFullHeading } =
    extractCarParts(data);

  const dealTitle = (data.dealBadge.trim() || 'PORT BALANCE DEAL').toUpperCase();
  const portRaw = data.arrivalLine1.trim() || 'Castries Port';
  const portName = portRaw.replace(/^arriving\s+(at\s+)?/i, '').trim() || 'Castries Port';
  const arrivalDate = data.arrivalDate.trim() || 'TBA';

  const engineVal = data.spec2Value.trim();
  const fuelVal = data.spec3Value.trim();
  let engineLine = engineVal || fuelVal || '—';
  if (engineVal && fuelVal) {
    engineLine = engineVal.toLowerCase().includes(fuelVal.toLowerCase())
      ? engineVal
      : `${engineVal} ${fuelVal}`;
  }

  const priceAmount = data.priceAmount.trim() || '0';
  const landedWord = (data.priceSubLine1.trim() || 'landed').toLowerCase();
  const priceLine = `US $${priceAmount} (${landedWord})`;

  const modelTag = toHashtagToken(modelBase);
  const fullModelTag = toHashtagToken(carNameWithoutYear);
  const highlightTag = toHashtagToken(highlightTitle || fuelVal);
  const dealTag = toHashtagToken(dealTitle) || 'PortBalanceDeal';
  const portLocationToken = toHashtagToken(portName.replace(/\bport\b/i, '').trim()) || 'Castries';

  const dynamicTags = Array.from(
    new Set(
      [
        '#PJSVenture',
        modelTag ? `#${modelTag}` : '',
        fullModelTag && fullModelTag !== modelTag ? `#${fullModelTag}` : '',
        highlightTag ? `#${highlightTag}` : '',
        '#CarsForSale',
        `#${dealTag}`,
        '#JapaneseCars',
        '#UsedCars',
        '#CarImport',
        `#${portLocationToken}`,
        '#SaintLucia',
        '#Caribbean',
        '#AutoExport',
      ].filter(Boolean)
    )
  ).join(' ');

  const lines = [
    `🚗 ${dealTitle}: ${carFullHeading}`,
    `Already shipped and arriving at ${portName} on ${arrivalDate}! 🇱🇨⚓`,
    `The first buyer has paid the 30% deposit. Pay the remaining balance and the Bill of Lading is released to you. It's a fast way to own a clean, ready-to-collect ${carNameWithoutYear}.`,
    `✅ Year: ${year || '—'}`,
    `✅ Mileage: ${data.spec1Value.trim() || '—'}`,
    `✅ Engine: ${engineLine}`,
    `✅ Transmission: ${data.spec4Value.trim() || '—'}`,
    `✅ Steering: ${data.steering.trim() || 'RHD'}`,
    `✅ Color: ${data.color.trim() || '—'}`,
    `✅ Seats: ${data.seats.trim() || '5'}`,
    `💰 C&F Price: ${priceLine}`,
    `Fuel-efficient, easy to drive and perfect for daily use. Deals like this go fast, so message us now to reserve it.`,
    `📩 ${data.email.trim() || 'pjsventture@gmail.com'}`,
    `🌐 ${data.website.trim() || 'www.pjsventure.com'}`,
    `📱 DM us on Facebook`,
    dynamicTags,
  ];

  return lines.join('\n');
}
