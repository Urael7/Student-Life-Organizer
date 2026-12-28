import { sumOf } from '../finance';
import { Budget } from '../models/Budget';
import { Transaction } from '../models/Transaction';

/** This month's budget. `limit` is 0 until the user sets one. */
export async function currentBudget(userId: string, today: string) {
  const month = today.slice(0, 7);
  const [budget, expenses] = await Promise.all([
    Budget.findOne({ user: userId }).sort({ updatedAt: -1 }),
    Transaction.find({ user: userId, type: 'expense', date: { $regex: `^${month}` } }),
  ]);
  return { month, limit: budget?.limit ?? 0, used: sumOf(expenses, 'expense', month) };
}
