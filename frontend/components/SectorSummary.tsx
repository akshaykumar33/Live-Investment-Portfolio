import { CSSProperties } from "react";
import { SectorSummaryItem } from "../types";
import { formatNumber, formatPercentage, formatSigned, getGainLoss, getReturn } from "../utils/formatters";

interface SectorSummaryProps {
  data: SectorSummaryItem[];
}

export default function SectorSummary({ data }: SectorSummaryProps) {
  const largest = Math.max(...data.map((sector) => Math.abs(sector.gainLoss)), 1);

  return (
    <section className="sectors" aria-label="Gain or loss by sector">
      <h2>Gain or loss by sector</h2>
      <ul>
        {data.map((sector) => (
          <li
            key={sector.sector}
            title={`${sector.sector}: invested ₹${formatNumber(sector.investment)}, now ₹${formatNumber(sector.presentValue)}`}
          >
            <span>{sector.sector}</span>
            <span className="track" aria-hidden="true">
              <span
                className={`bar ${getGainLoss(sector.gainLoss)}`}
                style={{ "--size": Math.abs(sector.gainLoss) / largest } as CSSProperties}
              />
            </span>
            <span className={`amount ${getGainLoss(sector.gainLoss)}`}>{formatSigned(sector.gainLoss)}</span>
            <span className="soft">{formatPercentage(getReturn(sector.investment, sector.presentValue), 1)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
