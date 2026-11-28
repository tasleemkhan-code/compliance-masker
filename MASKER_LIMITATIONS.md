# Masker Limitations

1. **Single names** ("Jane" alone) are not detected. Only 2+ capitalized words or titled names ("Dr. Rao").
2. **Lowercase names** ("jane smith") are missed.
3. **Names that look like normal words** ("Will Wright", "Mark Hill") can be false positives or negatives.
4. **Nicknames/variants** ("Bob" vs "Robert Brown") get different tokens.
5. **Non-English names** are only partly handled.
6. **PII in images/scans** is not read (no OCR).
7. **PII in PDF headers/footers/spreadsheet cells** is only handled if text extraction returns it.
8. **Account numbers**: only `AC-xxxx` style and 8-17 digit numbers; other formats are missed.
9. **Dollar amounts** are masked only when a person/account is in the same sentence.
10. **Token collision**: if a document literally contains "[CLIENT_1]", rehydration could mis-replace it.
11. **Stop-word list** is hand-made; new company/place words may be wrongly masked as names.
12. **Mapping store** is a local SQLite file with no encryption; production needs encryption at rest and access control.
13. Regex is a heuristic. Production should add NER (e.g. Microsoft Presidio) on top.