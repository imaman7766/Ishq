import { connectDB } from './mongodb';
import TemplateSetting from '../models/TemplateSetting';
import type { TemplateStatus } from '../data/types';

export interface CatalogOverrideRecord {
  priceINR?: number;
  originalPriceINR?: number | null;
  status?: TemplateStatus;
  isFeatured?: boolean;
  sortOrder?: number | null;
}

export async function getLiveCatalogOverrides(): Promise<
  Record<string, CatalogOverrideRecord>
> {
  try {
    await connectDB();
    const docs = await TemplateSetting.find({})
      .select('slug priceINR originalPriceINR status isFeatured sortOrder -_id')
      .lean();

    const overrides: Record<string, CatalogOverrideRecord> = {};
    for (const doc of docs as Array<{
      slug: string;
      priceINR?: number | null;
      originalPriceINR?: number | null;
      status?: TemplateStatus | null;
      isFeatured?: boolean | null;
      sortOrder?: number | null;
    }>) {
      overrides[doc.slug] = {
        ...(typeof doc.priceINR === 'number' ? { priceINR: doc.priceINR } : {}),
        ...(typeof doc.originalPriceINR === 'number'
          ? { originalPriceINR: doc.originalPriceINR }
          : { originalPriceINR: null }),
        ...(doc.status ? { status: doc.status } : {}),
        ...(typeof doc.isFeatured === 'boolean' ? { isFeatured: doc.isFeatured } : {}),
        ...(typeof doc.sortOrder === 'number'
          ? { sortOrder: doc.sortOrder }
          : { sortOrder: null }),
      };
    }
    return overrides;
  } catch (err: unknown) {
    const digest =
      err && typeof err === 'object' && 'digest' in err
        ? String((err as { digest?: unknown }).digest)
        : '';
    if (
      digest === 'HANGING_PROMISE_REJECTION' ||
      digest === 'DYNAMIC_SERVER_USAGE'
    ) {
      throw err;
    }
    console.error('getLiveCatalogOverrides error:', err);
    return {};
  }
}
