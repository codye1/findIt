/** Розріджений вектор: слово → вага. Відсутнє слово має вагу 0. */
export type Vector = Map<string, number>;

/**
 * TF-IDF для набору документів, заданих списками слів.
 * TF = кількість слова в документі / кількість слів у документі.
 * IDF = ln((1 + N) / (1 + df)) + 1, де N — кількість документів, df — у скількох є слово.
 * Згладжування (+1) не дає спільному для всіх слову отримати вагу 0.
 */
export function tfIdfVectors(documents: string[][]): Vector[] {
  const counts = documents.map((words) => {
    const count: Vector = new Map();
    for (const word of words) count.set(word, (count.get(word) ?? 0) + 1);
    return count;
  });

  const documentFrequency: Vector = new Map();
  for (const count of counts) {
    for (const word of count.keys()) {
      documentFrequency.set(word, (documentFrequency.get(word) ?? 0) + 1);
    }
  }

  return counts.map((count, index) => {
    const vector: Vector = new Map();
    for (const [word, occurrences] of count) {
      const tf = occurrences / documents[index].length;
      const idf = Math.log((1 + documents.length) / (1 + documentFrequency.get(word)!)) + 1;
      vector.set(word, tf * idf);
    }
    return vector;
  });
}

/** Від 0 (немає спільних слів) до 1 (однаковий напрямок). Для порожнього вектора — 0. */
export function cosineSimilarity(a: Vector, b: Vector): number {
  const norm = (vector: Vector) => Math.hypot(...vector.values());
  const lengths = norm(a) * norm(b);
  if (lengths === 0) return 0;

  let dot = 0;
  for (const [word, weight] of a) dot += weight * (b.get(word) ?? 0);
  // Похибка дробових чисел не повинна давати значення понад 1.
  return Math.min(dot / lengths, 1);
}
