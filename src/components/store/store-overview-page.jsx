"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Package, ArrowLeftRight } from "lucide-react";
import {
  storeItems as seedItems,
  initialTransactions,
  getStockStatus,
  stockStatusLabels,
} from "./store-data";
import StockForm from "./stock-forms";
import "./store.css";

export default function StoreOverviewPage() {
  const [items, setItems] = useState(seedItems);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [availability, setAvailability] = useState("all");

  const categories = useMemo(
    () => [...new Set(items.map((item) => item.category))],
    [items],
  );

  function handleTransaction(entry) {
    setItems((current) =>
      current.map((item) =>
        item.id === entry.itemId
          ? {
              ...item,
              quantity:
                entry.type === "receive"
                  ? item.quantity + entry.quantity
                  : item.quantity - entry.quantity,
            }
          : item,
      ),
    );
    setTransactions((current) => [{ ...entry, id: Date.now() }, ...current]);
  }

  const filtered = items.filter((item) => {
    const text = search.trim().toLowerCase();
    const matchesText =
      !text ||
      item.name.toLowerCase().includes(text) ||
      item.location.toLowerCase().includes(text);
    const matchesCategory = category === "all" || item.category === category;
    const matchesAvailability =
      availability === "all" || getStockStatus(item) === availability;
    return matchesText && matchesCategory && matchesAvailability;
  });

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const lowCount = items.filter((i) => getStockStatus(i) === "low").length;
  const outCount = items.filter((i) => getStockStatus(i) === "out").length;
  const itemName = (id) => items.find((i) => i.id === id)?.name ?? "Unknown item";

  return (
    <div className="employee-directory-page">
      <div className="module-breadcrumb">
        <Link href="/">Dashboard</Link>
        <span>/</span>
        <span>Store</span>
      </div>

      <header className="employee-directory-heading">
        <div>
          <span className="section-kicker">ASSET MANAGEMENT</span>
          <h1>Store</h1>
          <p>Track stock on hand, receipts and items issued from stores.</p>
        </div>
      </header>

      <div className="store-summary-grid">
        <div className="store-summary-card">
          <strong>{items.length}</strong>
          <span>Item types</span>
        </div>
        <div className="store-summary-card">
          <strong>{totalQuantity}</strong>
          <span>Total units in store</span>
        </div>
        <div className="store-summary-card is-warn">
          <strong>{lowCount}</strong>
          <span>Low stock items</span>
        </div>
        <div className="store-summary-card is-danger">
          <strong>{outCount}</strong>
          <span>Out of stock</span>
        </div>
      </div>

      <section className="panel" aria-label="Stock list">
        <div className="store-filters">
          <input
            type="search"
            placeholder="Search by item or location"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search stock"
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
            <option value="all">All categories</option>
            {categories.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
          <select value={availability} onChange={(e) => setAvailability(e.target.value)} aria-label="Filter by availability">
            <option value="all">All availability</option>
            <option value="in">In stock</option>
            <option value="low">Low stock</option>
            <option value="out">Out of stock</option>
          </select>
        </div>

        {filtered.length > 0 ? (
          <div className="register-table-wrap">
            <table className="register-table">
              <caption className="sr-only">Store stock</caption>
              <thead>
                <tr>
                  <th scope="col">ITEM</th>
                  <th scope="col">CATEGORY</th>
                  <th scope="col">AVAILABLE</th>
                  <th scope="col">REORDER LEVEL</th>
                  <th scope="col">LOCATION</th>
                  <th scope="col">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const status = getStockStatus(item);
                  return (
                    <tr key={item.id}>
                      <td><strong>{item.name}</strong></td>
                      <td>{item.category}</td>
                      <td>{item.quantity}</td>
                      <td>{item.reorderThreshold}</td>
                      <td>{item.location}</td>
                      <td>
                        <span className={`store-badge is-${status}`}>
                          {stockStatusLabels[status]}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="register-empty">
            <span className="empty-register-icon">
              <Package size={21} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <strong>No matching items</strong>
            <p>Change your search or filters and try again.</p>
          </div>
        )}
      </section>

      <div className="store-forms-grid">
        <StockForm mode="receive" items={items} onSubmit={handleTransaction} />
        <StockForm mode="issue" items={items} onSubmit={handleTransaction} />
      </div>

      <section className="panel" aria-label="Stock transactions">
        <h2 className="store-section-title">Stock movements</h2>
        {transactions.length > 0 ? (
          <div className="register-table-wrap">
            <table className="register-table">
              <caption className="sr-only">Stock movements</caption>
              <thead>
                <tr>
                  <th scope="col">DATE</th>
                  <th scope="col">TYPE</th>
                  <th scope="col">ITEM</th>
                  <th scope="col">QUANTITY</th>
                  <th scope="col">SOURCE / RECIPIENT</th>
                  <th scope="col">REFERENCE / NOTES</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id}>
                    <td>{t.date}</td>
                    <td>
                      <span className={`store-badge is-${t.type}`}>
                        {t.type === "receive" ? "Received" : "Issued"}
                      </span>
                    </td>
                    <td>{itemName(t.itemId)}</td>
                    <td>{t.type === "receive" ? "+" : "−"}{t.quantity}</td>
                    <td>{t.party}</td>
                    <td>{t.note || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="register-empty">
            <span className="empty-register-icon">
              <ArrowLeftRight size={21} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <strong>No stock movements yet</strong>
            <p>Received and issued items will appear here.</p>
          </div>
        )}
      </section>
    </div>
  );
}