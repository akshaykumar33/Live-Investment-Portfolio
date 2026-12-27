"use client";

import { useState, useEffect, useCallback } from "react";
import objectHash from "object-hash";

import SearchBar from "../components/SearchBar";
import SectorFilter from "../components/SectorFilter";
import RefreshButton from "../components/RefreshButton";
import LastUpdated from "../components/LastUpdated";
import PortfolioSummary from "../components/PortfolioSummary";
import PortfolioTable from "../components/PortfolioTable";
import SectorSummary from "../components/SectorSummary";

import {
  fetchPortfolio,
  fetchSummary,
  fetchSectorSummary,
  refreshPrices,
} from "../utils/api";

import { useSocket } from "../utils/socket";
import { PortfolioItem, SectorSummaryItem, Summary } from "../types";

export default function Page() {
  const [search, setSearch] = useState("");
  const [sector, setSector] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const [portfolioData, setPortfolioData] = useState<PortfolioItem[]>([]);
  const [summaryData, setSummaryData] = useState<Summary | null>(null);
  const [sectorSummaryData, setSectorSummaryData] = useState<
    SectorSummaryItem[]
  >([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Store the hash of portfolioData to detect changes efficiently
  const [portfolioDataHash, setPortfolioDataHash] = useState<string>("");

  const socket = useSocket();

  // Enhanced loadData that optionally shows skeleton loader (loading)
  const loadData = useCallback(
    async (showLoading = true) => {
      if (showLoading) setLoading(true);
      try {
        const [portfolio, summary, sectorSummary] = await Promise.all([
          fetchPortfolio({
            search,
            sector,
            sortKey: sortKey || "",
            sortOrder,
          }),
          fetchSummary(),
          fetchSectorSummary(),
        ]);
        setPortfolioData(portfolio);
        setFailed(false);
        setLastUpdated(new Date());
        setSummaryData(summary);
        setSectorSummaryData(sectorSummary);

        // Update hash after new data set
        const newHash = objectHash(portfolio);
        setPortfolioDataHash(newHash);
      } catch (error) {
        console.error("Error loading data:", error);
        setFailed(true);
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    [search, sector, sortKey, sortOrder]
  );

  // Initial load on mount or filtering/sorting change
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Compare hashes and update portfolio data only if changed on socket update
  useEffect(() => {
    if (!socket) return;

    function onPricesUpdated(updatedPortfolio: PortfolioItem[]) {
      const newHash = objectHash(updatedPortfolio);
      // console.log("hash",newHash,portfolioDataHash)
      if (newHash !== portfolioDataHash) {
        setLoading(true); // Show skeleton only if data changed
        setPortfolioData(updatedPortfolio);
        setPortfolioDataHash(newHash);

        // Refresh other related data silently without skeleton
        loadData(false).finally(() => setLoading(false));

        setLastUpdated(new Date());
      } else {
        // No data change, just update lastUpdated timestamp
        setLastUpdated(new Date());
      }
    }

    socket.on("pricesUpdated", onPricesUpdated);
    return () => {
      socket.off("pricesUpdated", onPricesUpdated);
    };
  }, [socket, portfolioDataHash, loadData]);

  // Refresh button handler
  async function onRefresh() {
    setRefreshing(true);
    try {
      await refreshPrices();
      setLastUpdated(new Date());
      await loadData(false);
    } catch (error) {
      console.error("Refresh failed:", error);
    } finally {
      setRefreshing(false);
    }
  }

  function onSortChange(columnKey: string) {
    if (sortKey === columnKey) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(columnKey);
      setSortOrder("asc");
    }
  }

  return (
    <main className="page">
      <header className="top">
        <div>
          <h1>Portfolio Dashboard</h1>
          <p className="soft">Made by Akshaykumar Patil</p>
        </div>
        <div className="refresh">
          <LastUpdated lastUpdated={lastUpdated} />
          <RefreshButton onClick={onRefresh} loading={refreshing} />
        </div>
      </header>

      <div className="overview">
        <PortfolioSummary summary={summaryData} />
        <SectorSummary data={sectorSummaryData} />
      </div>

      <section className="holdings" aria-label="Holdings">
        <div className="controls">
          <h2>Holdings</h2>
          <SearchBar value={search} onChange={setSearch} />
          <SectorFilter selected={sector} onChange={setSector} />
        </div>
        {failed ? (
          <div className="message" role="alert">
            <p>The price server did not answer. It sleeps when nobody is using it, so a second try usually works.</p>
            <button type="button" className="button" onClick={() => loadData()}>
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className="message" role="status">
            <p>Loading live prices. The first visit can take up to a minute.</p>
            {Array.from({ length: 6 }, (_, row) => (
              <div className="placeholder" key={row} />
            ))}
          </div>
        ) : portfolioData.length === 0 ? (
          <p className="message">No holdings match this search.</p>
        ) : (
          <PortfolioTable data={portfolioData} sortKey={sortKey} sortOrder={sortOrder} onSortChange={onSortChange} />
        )}
      </section>
    </main>
  );
}
