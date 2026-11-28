import { UnitOfWorkInterface } from "../ports/repositories/unitOfWorkInterface.js";
import { ConflictError } from "../errors.js";

export async function assertPlanIsMutable(
  uow: UnitOfWorkInterface,
  monthlyPlanId: number
): Promise<void> {
  const reflection = await uow.monthlyReflections.findByPlanId(monthlyPlanId);
  if (reflection?.isCompleted()) {
    throw new ConflictError(
      "This month is locked because its monthly reflection is completed. Change reflection status to Draft to modify the plan or transactions."
    );
  }
}
