import type {
  AddTransactionInput,
  TransactionRepository,
} from "../../domain/ports/transaction.repository.ts";

export type { AddTransactionInput };

export class AddTransaction {
  private readonly repository: TransactionRepository;

  constructor(repository: TransactionRepository) {
    this.repository = repository;
  }

  async execute(input: AddTransactionInput): Promise<unknown> {
    return this.repository.insert(input);
  }
}
