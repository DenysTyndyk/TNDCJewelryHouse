import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { listExchangeRates } from '../api/catalogApi';
import type { Currency, ExchangeRate } from '../types';
import { currencyHint, formatPrice } from '../utils/price';

const STORAGE_KEY = 'currency';

type CurrencyContextValue = {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  currencies: Currency[]; // UAH + every currency that has a saved rate
  rates: ExchangeRate[];
  reloadRates: () => Promise<void>;
  format: (uah: string | number) => string;
  hint: (uah: string | number) => string; // " (≈ 1 250 PLN)" next to a UAH amount, '' for UAH
};

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);

function readSaved(): Currency {
  try {
    return (localStorage.getItem(STORAGE_KEY) as Currency | null) ?? 'UAH';
  } catch {
    return 'UAH';
  }
}

// Display currency only (D9): separate from the UI language; cart and checkout stay in UAH
export const CurrencyProvider = ({ children }: { children: React.ReactNode }) => {
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [chosen, setChosen] = useState<Currency>(readSaved);

  const reloadRates = useCallback(async () => {
    setRates(await listExchangeRates());
  }, []);

  useEffect(() => {
    reloadRates().catch(() => setRates([])); // no rates = UAH only
  }, [reloadRates]);

  function setCurrency(c: Currency) {
    setChosen(c);
    try {
      localStorage.setItem(STORAGE_KEY, c);
    } catch {
      // ignore storage errors (e.g. private browsing)
    }
  }

  const currencies: Currency[] = ['UAH', ...rates.map((r) => r.currency)];
  const currency = currencies.includes(chosen) ? chosen : 'UAH';
  const format = (uah: string | number) => formatPrice(uah, currency, rates);
  const hint = (uah: string | number) => currencyHint(uah, currency, rates);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, currencies, rates, reloadRates, format, hint }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrency must be used within CurrencyProvider');
  }
  return ctx;
};
