import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'lifecycle_events' })
@Index('IDX_lifecycle_events_company_occurred', ['companyId', 'occurredAt'])
export class LifecycleEvent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid', name: 'company_id' })
  companyId!: string;

  @Column({ type: 'varchar', length: 80, name: 'event_type' })
  eventType!: string;

  @Column({ type: 'varchar', length: 40, name: 'entity_type' })
  entityType!: string;

  @Column({ type: 'uuid', name: 'entity_id' })
  entityId!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'jsonb', name: 'before_state', nullable: true })
  beforeState!: Record<string, unknown> | null;

  @Column({ type: 'jsonb', name: 'after_state', nullable: true })
  afterState!: Record<string, unknown> | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'occurred_at' })
  occurredAt!: Date;
}
