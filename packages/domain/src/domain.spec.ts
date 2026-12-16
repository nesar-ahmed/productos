import { describe, expect, it } from 'vitest';
import {
  LIFECYCLE_EVENT_TYPES,
  PROVENANCE_ENTITY_TYPES,
  PRODUCT_STATUSES,
  USER_ROLES,
} from './index.js';

describe('domain constants', () => {
  it('defines supported product statuses', () => {
    expect(PRODUCT_STATUSES).toEqual(['draft', 'active', 'archived']);
  });

  it('defines provenance entity types', () => {
    expect(PROVENANCE_ENTITY_TYPES).toContain('product');
    expect(PROVENANCE_ENTITY_TYPES).toContain('passport');
  });

  it('defines lifecycle event types', () => {
    expect(LIFECYCLE_EVENT_TYPES).toContain('product.created');
    expect(LIFECYCLE_EVENT_TYPES).toContain('passport.published');
  });

  it('defines user roles', () => {
    expect(USER_ROLES).toEqual(['admin', 'member']);
  });
});
