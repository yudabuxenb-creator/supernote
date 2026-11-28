import type { CartItem } from '../types';
import { BRANCHES, type Branch } from './branches';

export interface BranchPriceEstimate {
  branch: Branch;
  subtotal: number;
  missingCount: number;
  missingNames: string[];
  itemCount: number;
}

export interface CartComparison {
  estimates: BranchPriceEstimate[];
  cheapest: BranchPriceEstimate | null;
  activeEstimate: BranchPriceEstimate | null;
  savingsVsActive: number;
  savingsVsMostExpensive: number;
}

export function branchPriceOf(branch: Branch, item: CartItem): number {
  return Math.round(item.price * item.quantity * branch.priceMultiplier * 100) / 100;
}

/**
 * Compares the user's pending shopping list across all known branches.
 * Prices are derived from the active cart prices scaled by each branch's
 * price multiplier; items whose barcode is listed as missing in a branch
 * are counted as unavailable there.
 */
export function compareCartAcrossBranches(items: CartItem[], activeBranchId: string): CartComparison {
  const listItems = items.filter((item) => item.status === 'pending');

  const estimates: BranchPriceEstimate[] = BRANCHES.map((branch) => {
    let subtotal = 0;
    let missingCount = 0;
    const missingNames: string[] = [];
    for (const item of listItems) {
      if (branch.missingBarcodes.includes(item.barcode)) {
        missingCount += 1;
        missingNames.push(item.name);
        continue;
      }
      subtotal += branchPriceOf(branch, item);
    }
    return {
      branch,
      subtotal: Math.round(subtotal * 100) / 100,
      missingCount,
      missingNames,
      itemCount: listItems.length,
    };
  }).sort((a, b) => a.subtotal - b.subtotal);

  const cheapest = estimates.find((estimate) => estimate.missingCount === 0) ?? estimates[0] ?? null;
  const activeEstimate = estimates.find((estimate) => estimate.branch.id === activeBranchId) ?? null;
  const mostExpensive = estimates.reduce((worst, estimate) => (estimate.subtotal > worst.subtotal ? estimate : worst), estimates[0] ?? null);

  return {
    estimates,
    cheapest,
    activeEstimate,
    savingsVsActive: activeEstimate && cheapest ? Math.round((activeEstimate.subtotal - cheapest.subtotal) * 100) / 100 : 0,
    savingsVsMostExpensive: cheapest && mostExpensive ? Math.round((mostExpensive.subtotal - cheapest.subtotal) * 100) / 100 : 0,
  };
}

export function estimateCartAtBranch(branch: Branch, items: CartItem[]): BranchPriceEstimate {
  return (
    compareCartAcrossBranches(items, branch.id).estimates.find((estimate) => estimate.branch.id === branch.id) ?? {
      branch,
      subtotal: 0,
      missingCount: 0,
      missingNames: [],
      itemCount: 0,
    }
  );
}
