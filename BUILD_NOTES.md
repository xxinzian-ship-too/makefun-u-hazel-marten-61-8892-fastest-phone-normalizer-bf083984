# Build notes

- Fastest Phone Normalizer (`u-hazel-marten-61-8892-fastest-phone-normalizer-bf083984`), $2, deadline 2026-12-25 09:00 Beijing.
- E.164 normalizer with country-code table, trunk rules and 00/011 prefixes; file IO per rules.
- local stdin tests: passed ('+1 (415) 555-0132' -> '+14155550132' ok; '0044 20 7946 0958' -> '+442079460958' ok; '011 81 90-1234-5678' -> '+819012345678' ok; '+44 (0)20 7946 0958\n+33 1 42 68 53 00\n41' -> '+442079460958\n+33142685300\n+14155550132\n' ok)
- Status: NOT submitted; awaiting owner confirmation.
