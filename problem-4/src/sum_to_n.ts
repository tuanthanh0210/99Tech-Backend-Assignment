function assertInteger(n: number): void {
  if (typeof n !== 'number' || !Number.isInteger(n)) {
    throw new TypeError('n must be a finite integer');
  }
}

function sum_to_n_a(n: number): number {
  assertInteger(n);
  const m = Math.abs(n);
  const total = (m * (m + 1)) / 2;
  return n < 0 ? -total : total;
}

function sum_to_n_b(n: number): number {
  assertInteger(n);
  if (n === 0) return 0;
  const limit = Math.abs(n);
  let sum = 0;
  for (let i = 1; i <= limit; i++) {
    sum += i;
  }
  return n < 0 ? -sum : sum;
}

function divideAndConquerSum(lo: number, hi: number): number {
  if (lo === hi) return lo;
  const mid = Math.floor((lo + hi) / 2);
  return divideAndConquerSum(lo, mid) + divideAndConquerSum(mid + 1, hi);
}

function sum_to_n_c(n: number): number {
  assertInteger(n);
  if (n === 0) return 0;
  const limit = Math.abs(n);
  const total = divideAndConquerSum(1, limit);
  return n < 0 ? -total : total;
}

export { sum_to_n_a, sum_to_n_b, sum_to_n_c };
