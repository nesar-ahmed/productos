export const PROVENANCE_ENTITY_TYPES = [
  'product',
  'component',
  'supplier',
  'material',
  'certification',
  'passport',
] as const;

export type ProvenanceEntityType = (typeof PROVENANCE_ENTITY_TYPES)[number];

export const LIFECYCLE_EVENT_TYPES = [
  'product.created',
  'product.updated',
  'product.archived',
  'component.added',
  'component.updated',
  'component.replaced',
  'supplier.assigned',
  'origin.changed',
  'certification.added',
  'passport.published',
] as const;

export type LifecycleEventType = (typeof LIFECYCLE_EVENT_TYPES)[number];
