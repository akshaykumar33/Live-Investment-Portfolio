
import { formatNumber, formatPercentage, formatPrice, formatSigned, getGainLoss, getReturn } from "../utils/formatters";
import { PortfolioItem } from "../types";

interface PortfolioTableProps {
  data: PortfolioItem[];
  sortKey: string | null;
  sortOrder: "asc" | "desc";
  onSortChange: (key: string) => void;
}

const columns = [
  { key: "name", label: "Stock Name" },
  { key: "sector", label: "Sector" },
  { key: "purchasePrice", label: "Purchase Price" },
  { key: "quantity", label: "Qty" },
  { key: "investment", label: "Investment" },
  { key: "portfolioPercent", label: "Portfolio %" },
  { key: "symbol", label: "NSE/BSE" },
  { key: "cmp", label: "CMP" },
  { key: "presentValue", label: "Present Value" },
  { key: "gainLoss", label: "Gain/Loss" },
  { key: "gainLossPercent", label: "Gain/Loss %" },
  { key: "peRatio", label: "P/E" },
  { key: "latestEarnings", label: "Latest Earnings" },
];

export default function PortfolioTable({
  data,
  sortKey,
  sortOrder,
  onSortChange,
}: PortfolioTableProps) {
  return (
    <div className="table-scroll" tabIndex={0} role="group" aria-label="Holdings table, scrolls sideways">
      <table aria-label="Portfolio holdings table">
        <thead>
          <tr>
            {columns.map(({ key, label }) => (
              <th
                key={key}
                scope="col"
                className={key === "name" || key === "sector" ? "" : "number"}
                aria-sort={sortKey !== key ? "none" : sortOrder === "asc" ? "ascending" : "descending"}
              >
                <button type="button" onClick={() => onSortChange(key)}>
                  {label}
                  <span aria-hidden="true">{sortKey === key ? (sortOrder === "asc" ? "↑" : "↓") : ""}</span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((stock, id) => {
              return (
                <tr key={id}>
                  <th scope="row">{stock.name}</th>
                  <td>
                    {stock.sector}
                  </td>
                  <td className="number">
                    {formatPrice(stock.purchasePrice)}
                  </td>
                  <td className="number">{stock.quantity}</td>
                  <td className="number">
                    ₹{formatNumber(stock.investment)}
                  </td>
                  <td className="number">{stock.portfolioPercent}%</td>
                  <td className="number">{stock.symbol}</td>
                  <td className="number">{formatPrice(stock.cmp)}</td>
                  <td className="number">
                    ₹{formatNumber(stock.presentValue)}
                  </td>
                  <td className={`number ${getGainLoss(stock.gainLoss)}`}>{formatSigned(stock.gainLoss)}</td>
                  <td className={`number ${getGainLoss(stock.gainLoss)}`}>
                      {formatPercentage(getReturn(stock.investment, stock.presentValue))}
                    </td>
                  <td className="number">
                    {stock?.peRatio ? stock.peRatio.toFixed(2) : "No data"}
                  </td>
                  <td className="number">{stock.latestEarnings ? formatPrice(stock.latestEarnings) : "No data"}</td>
                  
                </tr>
              );
            })}
        </tbody>
      </table>
    </div>
  );
}
