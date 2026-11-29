import { InternalServerError } from "../errors.js";

export interface PersistableEntity {
  id: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export type PersistedEntity<T extends PersistableEntity> = T & {
  id: string;
  createdAt: Date;
  updatedAt: Date;
};

export function ensurePersistedEntity<T extends PersistableEntity>(
  entity: T,
  entityName: string
): PersistedEntity<T> {
  if (entity.id == null || entity.createdAt == null || entity.updatedAt == null) {
    throw new InternalServerError(`${entityName} must be persisted before mapping to DTO.`);
  }
  return entity as PersistedEntity<T>;
}
