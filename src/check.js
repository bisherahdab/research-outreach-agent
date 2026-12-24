// Checks a draft against the record of facts. Returns a list of problems.
// An empty list means the draft passed.

const numbersIn = (text) => text.match(/\d[\d,]*(?:\.\d+)?%?/g) || [];

function check(draft, record) {
  const facts = new Map(record.facts.map((f) => [f.id, f]));
  const replacedBy = new Map(
    record.facts.filter((f) => f.replaces).map((f) => [f.replaces, f.id])
  );
  const problems = [];

  draft.paragraphs.forEach((p, i) => {
    const add = (rule, message) => problems.push({ paragraph: i + 1, rule, message });
    const sources = p.sources || [];

    // 1. A paragraph that states a fact must name its source.
    if (!sources.length && !p.opinion) add("no-source", "States a fact without a source.");

    for (const id of sources) {
      // 2. The source must exist.
      if (!facts.has(id)) add("unknown-source", `${id} is not in the record.`);
      // 3. The source must be current.
      else if (replacedBy.has(id)) add("outdated-source", `${id} was replaced by ${replacedBy.get(id)}.`);
    }

    // 4. Every number must appear in a cited fact.
    const allowed = new Set(sources.flatMap((id) => numbersIn(facts.get(id)?.text || "")));
    if (!p.opinion) {
      for (const n of numbersIn(p.text)) {
        if (!allowed.has(n)) add("unsupported-number", `${n} is not in a cited fact.`);
      }
    }

    // 5. Some claims are never allowed.
    for (const phrase of record.neverClaim || []) {
      if (p.text.toLowerCase().includes(phrase.toLowerCase())) {
        add("never-claim", `"${phrase}" must never be claimed.`);
      }
    }
  });
  return problems;
}

module.exports = { check };
