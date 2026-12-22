"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  LOCATION_ZONES,
  PROPERTY_TYPE_OPTIONS,
  PURPOSE_OPTIONS,
  formatPrice,
} from "@/lib/constants";

export interface PropertyFilterValues {
  purpose: string;
  location: string;
  type: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
}

const PURPOSE_ITEMS = [
  { value: "all", label: "Any Purpose" },
  ...PURPOSE_OPTIONS,
];

const LOCATION_ITEMS = [
  { value: "all", label: "All Locations" },
  ...LOCATION_ZONES.map((zone) => ({ value: zone, label: zone })),
];

const TYPE_ITEMS = [
  { value: "all", label: "All Property Types" },
  ...PROPERTY_TYPE_OPTIONS,
];

const SORT_ITEMS = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

function formatPriceHint(raw: string): string | null {
  const num = Number(raw);
  if (!raw || !Number.isFinite(num) || num <= 0) return null;
  return formatPrice(num, null);
}

interface PropertiesFiltersProps {
  initialFilters: PropertyFilterValues;
  totalCount: number;
}

export function PropertiesFilters({
  initialFilters,
  totalCount,
}: PropertiesFiltersProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [sheetOpen, setSheetOpen] = useState(false);

  const [purpose, setPurpose] = useState(initialFilters.purpose || "all");
  const [location, setLocation] = useState(initialFilters.location || "all");
  const [type, setType] = useState(initialFilters.type || "all");
  const [minPrice, setMinPrice] = useState(initialFilters.minPrice || "");
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice || "");
  const [sort, setSort] = useState(initialFilters.sort || "newest");

  function pushFilters(next: PropertyFilterValues) {
    const params = new URLSearchParams();
    if (next.purpose && next.purpose !== "all") params.set("purpose", next.purpose);
    if (next.location && next.location !== "all") params.set("location", next.location);
    if (next.type && next.type !== "all") params.set("type", next.type);
    const minTrim = next.minPrice.trim();
    const maxTrim = next.maxPrice.trim();
    if (minTrim && Number.isFinite(Number(minTrim)) && Number(minTrim) > 0) {
      params.set("minPrice", String(Math.floor(Number(minTrim))));
    }
    if (maxTrim && Number.isFinite(Number(maxTrim)) && Number(maxTrim) > 0) {
      params.set("maxPrice", String(Math.floor(Number(maxTrim))));
    }
    if (next.sort && next.sort !== "newest") params.set("sort", next.sort);

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/properties?${qs}` : "/properties");
    });
    setSheetOpen(false);
  }

  function handleApply() {
    pushFilters({ purpose, location, type, minPrice, maxPrice, sort });
  }

  function handleReset() {
    setPurpose("all");
    setLocation("all");
    setType("all");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    startTransition(() => {
      router.push("/properties");
    });
    setSheetOpen(false);
  }

  function handleSortChange(nextSort: string | null) {
    const value = nextSort ?? "newest";
    setSort(value);
    pushFilters({
      purpose: initialFilters.purpose || "all",
      location: initialFilters.location || "all",
      type: initialFilters.type || "all",
      minPrice: initialFilters.minPrice || "",
      maxPrice: initialFilters.maxPrice || "",
      sort: value,
    });
  }

  const activeFilterCount = [
    initialFilters.purpose && initialFilters.purpose !== "all",
    initialFilters.location && initialFilters.location !== "all",
    initialFilters.type && initialFilters.type !== "all",
    Boolean(initialFilters.minPrice),
    Boolean(initialFilters.maxPrice),
  ].filter(Boolean).length;

  const minHint = formatPriceHint(minPrice);
  const maxHint = formatPriceHint(maxPrice);

  const filterControls = (idPrefix: string) => (
    <div className="space-y-4">
      <div>
        <label
          htmlFor={`${idPrefix}-purpose`}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          Purpose
        </label>
        <Select
          items={PURPOSE_ITEMS}
          value={purpose}
          onValueChange={(v) => setPurpose(v ?? "all")}
        >
          <SelectTrigger
            id={`${idPrefix}-purpose`}
            className="h-10 w-full rounded-xl border-slate-300 bg-white text-sm"
          >
            <SelectValue placeholder="Any Purpose" />
          </SelectTrigger>
          <SelectContent className="bg-white text-slate-900">
            {PURPOSE_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-location`}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          Location
        </label>
        <Select
          items={LOCATION_ITEMS}
          value={location}
          onValueChange={(v) => setLocation(v ?? "all")}
        >
          <SelectTrigger
            id={`${idPrefix}-location`}
            className="h-10 w-full rounded-xl border-slate-300 bg-white text-sm"
          >
            <SelectValue placeholder="All Locations" />
          </SelectTrigger>
          <SelectContent className="bg-white text-slate-900">
            {LOCATION_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-type`}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          Property Type
        </label>
        <Select
          items={TYPE_ITEMS}
          value={type}
          onValueChange={(v) => setType(v ?? "all")}
        >
          <SelectTrigger
            id={`${idPrefix}-type`}
            className="h-10 w-full rounded-xl border-slate-300 bg-white text-sm"
          >
            <SelectValue placeholder="All Property Types" />
          </SelectTrigger>
          <SelectContent className="bg-white text-slate-900">
            {TYPE_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor={`${idPrefix}-min-price`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Min Price (₹)
          </label>
          <Input
            id={`${idPrefix}-min-price`}
            type="number"
            min={0}
            step={100000}
            inputMode="numeric"
            placeholder="e.g. 5000000"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="h-10 rounded-xl border-slate-300 bg-white text-sm"
          />
          {minHint ? (
            <p className="mt-1 text-[11px] font-medium text-emerald-700">
              {minHint}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-max-price`}
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Max Price (₹)
          </label>
          <Input
            id={`${idPrefix}-max-price`}
            type="number"
            min={0}
            step={100000}
            inputMode="numeric"
            placeholder="e.g. 30000000"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="h-10 rounded-xl border-slate-300 bg-white text-sm"
          />
          {maxHint ? (
            <p className="mt-1 text-[11px] font-medium text-emerald-700">
              {maxHint}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-2 sm:flex-row lg:flex-col">
        <Button
          type="button"
          onClick={handleApply}
          disabled={isPending}
          className="h-10 w-full rounded-xl bg-emerald-700 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          {isPending ? "Updating..." : "Apply Filters"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleReset}
          disabled={isPending}
          className="h-10 w-full rounded-xl border-slate-300 text-sm text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="size-3.5" />
          Reset Filters
        </Button>
      </div>
    </div>
  );

  return (
    <div className="mb-6 flex flex-col gap-4">
      {/* Top Toolbar: Result count + mobile filter button + sort */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="flex items-center gap-3">
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 rounded-lg border-slate-300 px-3 text-sm font-medium text-slate-800 lg:hidden"
                />
              }
            >
              <SlidersHorizontal className="size-4 text-emerald-700" />
              Filters
              {activeFilterCount > 0 ? (
                <span className="ml-1 inline-flex size-5 items-center justify-center rounded-full bg-emerald-700 text-[11px] font-semibold text-white">
                  {activeFilterCount}
                </span>
              ) : null}
            </SheetTrigger>
            <SheetContent side="left" className="w-[86vw] max-w-sm overflow-y-auto bg-white p-0">
              <SheetHeader className="border-b border-slate-200 px-5 py-4">
                <SheetTitle className="text-left text-base font-semibold text-slate-900">
                  Filter Properties
                </SheetTitle>
              </SheetHeader>
              <div className="p-5">{filterControls("mobile")}</div>
            </SheetContent>
          </Sheet>

          <p className="text-sm text-slate-600">
            <span className="font-semibold text-slate-900">{totalCount}</span>{" "}
            {totalCount === 1 ? "property" : "properties"} found
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="properties-sort"
            className="hidden text-xs font-semibold uppercase tracking-wide text-slate-500 sm:inline"
          >
            Sort
          </label>
          <Select
            items={SORT_ITEMS}
            value={sort}
            onValueChange={handleSortChange}
          >
            <SelectTrigger
              id="properties-sort"
              className="h-9 w-[170px] rounded-lg border-slate-300 bg-white text-sm font-medium text-slate-800"
            >
              <SelectValue placeholder="Newest First" />
            </SelectTrigger>
            <SelectContent className="bg-white text-slate-900">
              {SORT_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Desktop Inline Filter Bar */}
      <div className="hidden rounded-2xl border border-slate-200 bg-slate-50/70 p-5 lg:block">
        <div className="grid grid-cols-6 items-end gap-3">
          <div>
            <label
              htmlFor="desktop-purpose"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Purpose
            </label>
            <Select
              items={PURPOSE_ITEMS}
              value={purpose}
              onValueChange={(v) => setPurpose(v ?? "all")}
            >
              <SelectTrigger
                id="desktop-purpose"
                className="h-10 w-full rounded-xl border-slate-300 bg-white text-sm"
              >
                <SelectValue placeholder="Any Purpose" />
              </SelectTrigger>
              <SelectContent className="bg-white text-slate-900">
                {PURPOSE_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label
              htmlFor="desktop-location"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Location
            </label>
            <Select
              items={LOCATION_ITEMS}
              value={location}
              onValueChange={(v) => setLocation(v ?? "all")}
            >
              <SelectTrigger
                id="desktop-location"
                className="h-10 w-full rounded-xl border-slate-300 bg-white text-sm"
              >
                <SelectValue placeholder="All Locations" />
              </SelectTrigger>
              <SelectContent className="bg-white text-slate-900">
                {LOCATION_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label
              htmlFor="desktop-type"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Property Type
            </label>
            <Select
              items={TYPE_ITEMS}
              value={type}
              onValueChange={(v) => setType(v ?? "all")}
            >
              <SelectTrigger
                id="desktop-type"
                className="h-10 w-full rounded-xl border-slate-300 bg-white text-sm"
              >
                <SelectValue placeholder="All Property Types" />
              </SelectTrigger>
              <SelectContent className="bg-white text-slate-900">
                {TYPE_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label
              htmlFor="desktop-min-price"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Min Price (₹){minHint ? ` · ${minHint}` : ""}
            </label>
            <Input
              id="desktop-min-price"
              type="number"
              min={0}
              step={100000}
              inputMode="numeric"
              placeholder="No min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="desktop-max-price"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Max Price (₹){maxHint ? ` · ${maxHint}` : ""}
            </label>
            <Input
              id="desktop-max-price"
              type="number"
              min={0}
              step={100000}
              inputMode="numeric"
              placeholder="No max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="h-10 rounded-xl border-slate-300 bg-white text-sm"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={handleApply}
              disabled={isPending}
              className="h-10 flex-1 rounded-xl bg-emerald-700 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              {isPending ? "..." : "Apply"}
            </Button>
            {activeFilterCount > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleReset}
                disabled={isPending}
                aria-label="Reset filters"
                title="Reset filters"
                className="size-10 rounded-xl border-slate-300 text-slate-600 hover:bg-white"
              >
                <RotateCcw className="size-4" />
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

