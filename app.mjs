import { readFileSync } from 'node:fs'

function analyze(data) {
  const threshold = data?.confidence_threshold;
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1 ||
      !Array.isArray(data?.pages) || !data.pages.length) {
    throw new Error('Supply a confidence threshold from 0 to 1 and at least one page.');
  }
  const seenPages = new Set();
  const queue = [];
  const emptyPages = [];
  let flaggedWords = 0;
  for (const page of data.pages) {
    if (typeof page?.page !== 'string' || !page.page.trim() || !Array.isArray(page.words)) {
      throw new Error('Each page needs a nonempty label and a word list.');
    }
    const id = page.page.trim();
    if (seenPages.has(id)) throw new Error('Repeated page: ' + id);
    seenPages.add(id);
    if (!page.words.length) {
      emptyPages.push(id);
      continue;
    }
    let sum = 0;
    const flags = [];
    for (const [index, word] of page.words.entries()) {
      if (typeof word?.text !== 'string' || !word.text.trim() ||
          !Number.isFinite(word.confidence) || word.confidence < 0 || word.confidence > 1) {
        throw new Error('Invalid word or confidence on page ' + id + ' at position ' + (index + 1));
      }
      if (word.confidence < threshold) {
        sum += threshold - word.confidence;
        flags.push({ position: index + 1, text: word.text, confidence: word.confidence });
      }
    }
    if (!flags.length) continue;
    flaggedWords += flags.length;
    queue.push({ page: id, word_count: page.words.length, deficit: sum / page.words.length, flags });
  }
  queue.sort((a, b) => b.deficit - a.deficit || b.flags.length - a.flags.length);
  return {
    scanned_pages: data.pages.length,
    flagged_words: flaggedWords,
    empty_pages: emptyPages,
    review_queue: queue.map(page => ({ ...page, deficit: Number(page.deficit.toFixed(4)) })),
  };
}

try {
  if (process.argv.length !== 3) throw new Error('Usage: node app.mjs input.json')
  console.log(JSON.stringify(analyze(JSON.parse(readFileSync(process.argv[2], 'utf8')))))
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
