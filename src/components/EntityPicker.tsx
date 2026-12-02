import { useLayoutEffect, useRef, useState } from "react";
import { Typeahead } from "@astryxdesign/core/Typeahead";
import type { SearchableItem, SearchSource } from "@astryxdesign/core/Typeahead";
import { useLanguage } from "@/contexts/LanguageContext";

type Item<T> = SearchableItem<T> & { auxiliaryData: T };

export type EntityPickerProps<T> = {
  label: string;
  value: T | null;
  onChange: (value: T | null) => void;
  /** Returns the matches for `q`; called with "" when the field gains focus. */
  search: (q: string) => Promise<T[]>;
  getLabel: (t: T) => string;
  getKey: (t: T) => string | number;
  placeholder?: string;
};

/** Debounce before each search, in ms. */
const DEBOUNCE_MS = 250;

/**
 * Picks one record (a taxon, a supplier, …) by searching the backend as the
 * user types. Shows the picked record's label and can be cleared. Replaces the
 * old SearchableSelect and AutocompleteSearch.
 */
export function EntityPicker<T>({
  label,
  value,
  onChange,
  search,
  getLabel,
  getKey,
  placeholder,
}: EntityPickerProps<T>) {
  const { t } = useLanguage();

  // The search source must stay the same object across renders; it reads the
  // latest callbacks from a ref so callers may pass inline functions.
  const latest = useRef({ search, getLabel, getKey });
  useLayoutEffect(() => {
    latest.current = { search, getLabel, getKey };
  });

  const [source] = useState<SearchSource<Item<T>>>(() => {
    const toItem = (entity: T): Item<T> => ({
      id: String(latest.current.getKey(entity)),
      label: latest.current.getLabel(entity),
      auxiliaryData: entity,
    });
    return {
      search: async (q) => (await latest.current.search(q)).map(toItem),
      bootstrap: async () => (await latest.current.search("")).map(toItem),
    };
  });

  const selected: Item<T> | null =
    value === null || value === undefined
      ? null
      : { id: String(getKey(value)), label: getLabel(value), auxiliaryData: value };

  return (
    <Typeahead<Item<T>>
      label={label}
      value={selected}
      onChange={(item) => onChange(item ? item.auxiliaryData : null)}
      searchSource={source}
      placeholder={placeholder}
      debounceMs={DEBOUNCE_MS}
      hasEntriesOnFocus
      emptySearchText={t("data.noResults", "No results found")}
      width="100%"
    />
  );
}
