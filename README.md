# Compliance Masker (Service 1: PII Masking & Security)

Release page: https://github.com/tasleemkhan-code/compliance-masker/releases

## Demo Video
[Watch the Service 1 demo] Link : https://github.com/tasleemkhan-code/compliance-masker/releases/download/v1.0/service1-demo.mp4.mp4

Detects PII, replaces it with stable tokens, stores the mapping server-side,
and forces every outbound LLM/embedding call through one masked choke point.

## Run
1. `npm install`
2. Terminal 1: `npm run fake-llm`
3. Terminal 2 (PowerShell): `$env:NODE_ENV="development"; npm run dev`
4. Open http://localhost:3000, paste a document, click Analyze.
5. Dev payload viewer: http://localhost:3000/dev/payloads

## Test
`npm test`

## Structure
- `src/pii/` detector, masker, mapping DB, choke-point client, safe logger
- `src/dev/` fake LLM + dev payload log
- `ui/` demo page with rehydration
- `tests/` unit tests + outbound-bytes integration test

See `MASKER_LIMITATIONS.md` for known edge cases.
