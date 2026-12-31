'use client';

import { useEffect, useMemo, useState } from 'react';
import { GIFT_TEMPLATES } from '../data/templates';
import type { GiftTemplate, TemplateStatus } from '../data/types';

export interface CatalogOverride {
  priceINR?: number;
  originalPriceINR?: number | null;
  status?: TemplateStatus;
  isFeatured?: boolean;
  sortOrder?: number | null;
}

export function useLiveCatalog(
  initialOverrides?: Record<string, CatalogOverride>
) {
  const [overrides, setOverrides] = useState<Record<string, CatalogOverride>>(
    () => initialOverrides ?? {}
  );

  useEffect(() => {
    if (initialOverrides) return;
    let active = true;
    fetch('/api/catalog-settings', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.ok && data.overrides) {
          setOverrides(data.overrides);
        }
      })
      .catch(() => {
        // Fallback silently to static catalog defaults
      });

    return () => {
      active = false;
    };
  }, [initialOverrides]);

  const templates: GiftTemplate[] = useMemo(() => {
    return GIFT_TEMPLATES.map((tpl, index) => {
      const ov = overrides[tpl.slug];
      const merged: GiftTemplate = !ov
        ? tpl
        : {
            ...tpl,
            ...(typeof ov.priceINR === 'number' ? { priceINR: ov.priceINR } : {}),
            ...(ov.originalPriceINR !== undefined
              ? { originalPriceINR: ov.originalPriceINR }
              : {}),
            ...(ov.status ? { status: ov.status } : {}),
            ...(typeof ov.isFeatured === 'boolean' ? { isFeatured: ov.isFeatured } : {}),
          };
      const order =
        typeof ov?.sortOrder === 'number' ? ov.sortOrder : Number.POSITIVE_INFINITY;
      return { merged, order, index };
    })
      .sort((a, b) => (a.order !== b.order ? a.order - b.order : a.index - b.index))
      .map((item) => item.merged);
  }, [overrides]);

  return { templates };
}
