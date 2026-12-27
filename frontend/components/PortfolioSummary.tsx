import { formatNumber, formatSigned, formatPercentage, getGainLoss, getReturn } from "../utils/formatters";
import { Summary } from "../types";

interface SummaryProps {
  summary: Summary | null;
}

export default function PortfolioSummary({ summary }: SummaryProps) {
  return (
    <section className="summary" aria-label="Portfolio summary">
      <h2>Current value</h2>
      <p className="total">{summary ? `₹${formatNumber(summary.presentValue)}` : "₹…"}</p>
      {summary && (
        <dl>
          <div>
            <dt>Invested</dt>
            <dd>₹{formatNumber(summary.totalInvestment)}</dd>
          </div>
          <div>
            <dt>Gain or loss</dt>
            <dd className={getGainLoss(summary.gainLoss)}>{formatSigned(summary.gainLoss)}</dd>
          </div>
          <div>
            <dt>Return</dt>
            <dd className={getGainLoss(summary.gainLoss)}>
              {formatPercentage(getReturn(summary.totalInvestment, summary.presentValue))}
            </dd>
          </div>
        </dl>
      )}
    </section>
  );
}
