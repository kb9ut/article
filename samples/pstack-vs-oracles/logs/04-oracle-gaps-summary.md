# Oracle check report

Run 266fcbb56502. Inputs: 1 source files, 1 oracle files, 1 ordinary test files, 0 authored mutants, seed (none), pool threads.

19 mutants (0 authored). 18 killed by a law on a reproducible route, 1 crashed production, **1 gaps**.

## Baseline

```text
oracle-gaps: baseline pass tests/lru.oracle.property.test.ts: 9 tests
oracle-gaps: baseline pass tests/lru.test.ts (ordinary): 3 tests
oracle-gaps: baseline all 1 oracle file pass
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### fn LRUCache.keys (src/lru.ts)

- **crashed**, line 32: ` this.map.keys() ` → ` undefined `
  - Key: ` src/lru.ts#LRUCache.keys:value-undefined:return [ ... this . map . keys ( ) ] `; rerun: `--only lru.ts:M19`
  - Production threw `TypeError: globalThis.__oracleGaps.v is not a function or its return value is not iterable` in `sample.lru.matches-model > fixed seed 1: generated`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: tests/lru.oracle.property.test.ts
  - Detail: TypeError: globalThis.__oracleGaps.v is not a function or its return value is not iterable

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|
| matches-model | 18 |