import type { Debt, DebtCreate } from "../../domain/entities/debt.ts";
import type { DebtRepository } from "../../domain/ports/debt.repository.ts";
import { normalizeDebtCreate } from "../../domain/rules/debt.ts";

export interface CreateDebtInput {
  userId: string;
  debt: DebtCreate;
}

export class CreateDebt {
  private readonly repository: DebtRepository;

  constructor(repository: DebtRepository) {
    this.repository = repository;
  }

  async execute(input: CreateDebtInput): Promise<Debt> {
    return this.repository.create({
      userId: input.userId,
      debt: normalizeDebtCreate(input.debt),
    });
  }
}
