"use client";

import { useState } from "react";

const today = () => new Date().toISOString().slice(0, 10);

export default function StockForm({ mode, items, onSubmit }) {
  const isReceive = mode === "receive";
  const empty = {
    itemId: "",
    quantity: "",
    party: "",
    date: today(),
    note: "",
  };
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setSuccess("");
  }

  function validate() {
    const next = {};
    const item = items.find((i) => String(i.id) === values.itemId);
    const qty = Number(values.quantity);

    if (!values.itemId) next.itemId = "Select an item.";
    if (!values.quantity) next.quantity = "Enter a quantity.";
    else if (!Number.isInteger(qty) || qty <= 0)
      next.quantity = "Quantity must be a whole number greater than 0.";
    else if (!isReceive && item && qty > item.quantity)
      next.quantity = `Insufficient stock. Only ${item.quantity} available.`;
    if (!values.party.trim())
      next.party = isReceive
        ? "Enter the source / supplier."
        : "Enter the recipient or department.";
    if (!values.date) next.date = "Select a date.";
    if (isReceive && !values.note.trim())
      next.note = "Enter a reference number.";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;
    onSubmit({
      type: mode,
      itemId: Number(values.itemId),
      quantity: Number(values.quantity),
      party: values.party.trim(),
      date: values.date,
      note: values.note.trim(),
    });
    setValues({ ...empty, date: today() });
    setErrors({});
    setSuccess(isReceive ? "Stock received successfully." : "Stock issued successfully.");
  }

  return (
    <form className="store-form" onSubmit={handleSubmit} noValidate>
      <h2>{isReceive ? "Receive stock" : "Issue stock"}</h2>

      <label>
        Item
        <select value={values.itemId} onChange={(e) => update("itemId", e.target.value)}>
          <option value="">Select item</option>
          {items.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} (available: {item.quantity})
            </option>
          ))}
        </select>
        {errors.itemId && <span className="store-error">{errors.itemId}</span>}
      </label>

      <label>
        Quantity
        <input
          type="number"
          min="1"
          value={values.quantity}
          onChange={(e) => update("quantity", e.target.value)}
        />
        {errors.quantity && <span className="store-error">{errors.quantity}</span>}
      </label>

      <label>
        {isReceive ? "Source / supplier" : "Recipient / department"}
        <input
          type="text"
          value={values.party}
          onChange={(e) => update("party", e.target.value)}
        />
        {errors.party && <span className="store-error">{errors.party}</span>}
      </label>

      <label>
        Date
        <input type="date" value={values.date} onChange={(e) => update("date", e.target.value)} />
        {errors.date && <span className="store-error">{errors.date}</span>}
      </label>

      <label>
        {isReceive ? "Reference no." : "Notes (optional)"}
        <input
          type="text"
          value={values.note}
          onChange={(e) => update("note", e.target.value)}
        />
        {errors.note && <span className="store-error">{errors.note}</span>}
      </label>

      <button type="submit" className="store-submit">
        {isReceive ? "Receive stock" : "Issue stock"}
      </button>
      {success && <p className="store-success" role="status">{success}</p>}
    </form>
  );
}