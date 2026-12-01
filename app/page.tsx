"use client";

import { useMemo, useState } from "react";
import ThemeToggle from "./ThemeToggle";

const TIP_PRESETS = [0, 10, 15, 18, 20, 25];

type Person = { id: number; name: string; weight: number };

const STARTING_PEOPLE: Person[] = [
  { id: 1, name: "Person 1", weight: 1 },
  { id: 2, name: "Person 2", weight: 1 },
];

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function toNumber(value: string): number {
  const n = parseFloat(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export default function Home() {
  const [bill, setBill] = useState("");
  const [taxPct, setTaxPct] = useState("");
  const [tipPct, setTipPct] = useState(18);
  const [customTip, setCustomTip] = useState("");
  const [roundUp, setRoundUp] = useState(false);
  const [nextId, setNextId] = useState(3);
  const [people, setPeople] = useState<Person[]>(STARTING_PEOPLE);

  const tipRate = customTip !== "" ? toNumber(customTip) : tipPct;

  const totals = useMemo(() => {
    const subtotal = toNumber(bill);
    const tax = subtotal * (toNumber(taxPct) / 100);
    const tip = subtotal * (tipRate / 100);
    const total = subtotal + tax + tip;
    const totalWeight = people.reduce((sum, p) => sum + p.weight, 0) || 1;
    const shares = people.map((p) => {
      const exact = (total * p.weight) / totalWeight;
      return { ...p, amount: roundUp ? Math.ceil(exact) : exact };
    });
    const collected = shares.reduce((sum, s) => sum + s.amount, 0);
    return { subtotal, tax, tip, total, shares, extra: collected - total };
  }, [bill, taxPct, tipRate, people, roundUp]);

  function addPerson() {
    setPeople((list) => [...list, { id: nextId, name: `Person ${nextId}`, weight: 1 }]);
    setNextId((n) => n + 1);
  }

  function updatePerson(id: number, patch: Partial<Person>) {
    setPeople((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  function removePerson(id: number) {
    setPeople((list) => (list.length > 1 ? list.filter((p) => p.id !== id) : list));
  }

  function reset() {
    setBill("");
    setTaxPct("");
    setTipPct(18);
    setCustomTip("");
    setRoundUp(false);
    setPeople(STARTING_PEOPLE);
    setNextId(3);
  }

  return (
    <main className="container">
      <header className="header">
        <h1>Bill Splitter</h1>
        <div className="header-actions">
          <button className="link" onClick={reset}>
            Reset
          </button>
          <ThemeToggle />
        </div>
      </header>

      <section className="card">
        <label className="field">
          <span>Bill amount</span>
          <div className="input-prefix">
            <span>$</span>
            <input
              inputMode="decimal"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={bill}
              onChange={(e) => setBill(e.target.value)}
              autoFocus
            />
          </div>
        </label>

        <label className="field">
          <span>Tax (%)</span>
          <input
            inputMode="decimal"
            type="number"
            min="0"
            step="0.1"
            placeholder="0"
            value={taxPct}
            onChange={(e) => setTaxPct(e.target.value)}
          />
        </label>

        <div className="field">
          <span>Tip</span>
          <div className="chips">
            {TIP_PRESETS.map((p) => (
              <button
                key={p}
                className={`chip ${customTip === "" && tipPct === p ? "active" : ""}`}
                onClick={() => {
                  setTipPct(p);
                  setCustomTip("");
                }}
              >
                {p}%
              </button>
            ))}
            <input
              className="chip-input"
              type="number"
              min="0"
              placeholder="Custom %"
              value={customTip}
              onChange={(e) => setCustomTip(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2>People ({people.length})</h2>
          <button className="btn" onClick={addPerson}>
            + Add person
          </button>
        </div>
        <p className="hint">Shares let someone pay more, e.g. 2 for a couple.</p>
        <ul className="people">
          {totals.shares.map((p) => (
            <li key={p.id} className="person">
              <input
                className="name"
                value={p.name}
                onChange={(e) => updatePerson(p.id, { name: e.target.value })}
                aria-label="Name"
              />
              <div className="stepper" aria-label="Shares">
                <button
                  aria-label="Fewer shares"
                  onClick={() => updatePerson(p.id, { weight: Math.max(1, p.weight - 1) })}
                >
                  &minus;
                </button>
                <span>{p.weight}&times;</span>
                <button aria-label="More shares" onClick={() => updatePerson(p.id, { weight: p.weight + 1 })}>
                  +
                </button>
              </div>
              <strong className="amount">{money.format(p.amount)}</strong>
              <button
                className="remove"
                onClick={() => removePerson(p.id)}
                disabled={people.length === 1}
                aria-label={`Remove ${p.name}`}
              >
                &times;
              </button>
            </li>
          ))}
        </ul>
        <label className="toggle">
          <input type="checkbox" checked={roundUp} onChange={(e) => setRoundUp(e.target.checked)} />
          Round each share up to the nearest dollar
        </label>
      </section>

      <section className="card summary">
        <div>
          <span>Subtotal</span>
          <span>{money.format(totals.subtotal)}</span>
        </div>
        <div>
          <span>Tax</span>
          <span>{money.format(totals.tax)}</span>
        </div>
        <div>
          <span>Tip ({tipRate}%)</span>
          <span>{money.format(totals.tip)}</span>
        </div>
        <div className="grand">
          <span>Total</span>
          <span>{money.format(totals.total)}</span>
        </div>
        {roundUp && totals.extra > 0.004 && (
          <div className="extra">
            <span>Extra from rounding</span>
            <span>{money.format(totals.extra)}</span>
          </div>
        )}
      </section>
    </main>
  );
}
