import { useEffect, useMemo, useState } from 'react';
import { presetCategories, type PresetCategory, type SpecialtyPreset } from '../data/studio';

const PAGE_SIZE = 12;

type CategoryCounts = Record<PresetCategory, number>;

function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLocaleLowerCase('pt-BR');
}

export function usePresetCatalog<T extends SpecialtyPreset>(presets: T[], initialCategory: PresetCategory | 'all' = 'all') {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<PresetCategory | 'all'>(initialCategory);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => setCategory(initialCategory), [initialCategory]);

  const filteredPresets = useMemo(() => {
    const normalizedQuery = normalizeSearch(query);
    return presets.filter((preset) => {
      const categoryLabel = presetCategories.find((item) => item.id === preset.category)?.label ?? '';
      const searchable = normalizeSearch([preset.name, preset.role, preset.clinicName, categoryLabel, ...preset.keywords].join(' '));
      return (category === 'all' || preset.category === category) && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [presets, query, category]);

  const categories = useMemo(() => presetCategories.filter((item) => presets.some((preset) => preset.category === item.id)), [presets]);
  const categoryCounts = useMemo(() => Object.fromEntries(presetCategories.map((item) => [
    item.id,
    presets.filter((preset) => preset.category === item.id).length,
  ])) as CategoryCounts, [presets]);

  useEffect(() => setVisibleCount(PAGE_SIZE), [query, category]);

  const showMore = () => setVisibleCount((visible) => Math.min(visible + PAGE_SIZE, filteredPresets.length));
  const hasMore = visibleCount < filteredPresets.length;

  return {
    query,
    setQuery,
    category,
    setCategory,
    categories,
    categoryCounts,
    filteredPresets,
    visiblePresets: filteredPresets.slice(0, visibleCount),
    visibleCount,
    hasMore,
    remaining: Math.max(0, filteredPresets.length - visibleCount),
    showMore,
  };
}
