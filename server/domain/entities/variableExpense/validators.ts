import { Decimal } from "../../valueObjects/decimal.js";
import {
  EmptyVariableExpenseTitleError,
  InvalidVariableExpenseAmountError,
  InvalidVariableExpenseNotesError,
} from "./errors.js";

export function validateVariableExpenseTitle(title: string): void {
  if (!title || title.trim() === "" || title.trim().length > 200) {
    throw new EmptyVariableExpenseTitleError();
  }
}

export function validateVariableExpenseAmount(amount: Decimal): void {
  if (!amount.isFinite() || amount.lte(0)) {
    throw new InvalidVariableExpenseAmountError();
  }
}

export function validateVariableExpenseNotes(notes: string | null): void {
  if (notes !== null && notes.length > 2000) {
    throw new InvalidVariableExpenseNotesError();
  }
}
