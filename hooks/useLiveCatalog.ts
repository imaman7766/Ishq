'use client';

import { useEffect, useMemo, useState } from 'react';
import { GIFT_TEMPLATES } from '../data/templates';
import type { GiftTemplate, TemplateStatus } from '../data/types';

interface CatalogOverride {
  priceINR?: number;
  originalPriceINR?: number | null;
  status?: TemplateStatus;
  isFeatured?: boolean;
}

export function useLiveCatalog() {
  const [overrides, setOverrides] = useState<Record<string, CatalogOverride>>({});

  useEffect(() => {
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
  }, []);

  const templates: GiftTemplate[] = useMemo(() => {
    return GIFT_TEMPLATES.map((tpl) => {
      const ov = overrides[tpl.slug];
      if (!ov) return tpl;
      return {
        ...tpl,
        ...(typeof ov.priceINR === 'number' ? { priceINR: ov.priceINR } : {}),
        ...(ov.originalPriceINR !== undefined
          ? { originalPriceINR: ov.originalPriceINR }
          : {}),
        ...(ov.status ? { status: ov.status } : {}),
        ...(typeof ov.isFeatured === 'boolean' ? { isFeatured: ov.isFeatured } : {}),
      };
    });
  }, [overrides]);

  return { templates };
}