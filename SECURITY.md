# Security Policy

## Reporting a vulnerability

Please do not open a public issue for a vulnerability.

Use GitHub's private reporting: https://github.com/nirholas/robinhood-chain-launcher/security/advisories/new

You will get an acknowledgement within 3 business days and a status update within 10. Fixes ship in the next release with credit to the reporter unless you prefer otherwise.

## Scope

In scope: this repository's code and its documented configuration. Out of scope: third-party services it talks to, and findings that need a compromised machine or a leaked key.

## Supported versions

The latest release (or the default branch when there are no releases) receives fixes.

<!-- pq-crypto:start -->
## Cryptography and post-quantum readiness

Reviewed 2026-12-10 against NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA), NIST IR 8547 and NSA CNSA 2.0.

| Area | What this repository uses | Quantum status |
|---|---|---|
| Transport (Node.js) | TLS comes from the OpenSSL bundled with Node. `engines.node` is `^22.20.0 \|\| >=24.5.0`. | Node 22.20+ and 24.5+ bundle OpenSSL 3.5, which offers the hybrid X25519MLKEM768 key exchange (X25519 plus ML-KEM-768, FIPS 203) by default. Node 18 and 20 are end of life and bundle OpenSSL 3.0, which cannot negotiate it. |
| Launch salt | `src/rails/noxa.ts` picks the NOXA launch salt, which decides the new token's address, from 32 bytes of `crypto.getRandomValues`. It used to be a keccak256 of the symbol, the clock and `Math.random`, which could be guessed. | Symmetric and safe. A test pins the length and that the salt ignores the clock and `Math.random`. |
| HTTP API | `src/api/server.ts` can launch coins with the operator key. It now requires `Authorization: Bearer $HOOD_API_TOKEN` on every route but `/health` (SHA-256 of both sides, `timingSafeEqual`), refuses to start with `LIVE=1` and no token, and listens on 127.0.0.1 unless `HOST` is set. | Symmetric and safe for a 256-bit random token. Put TLS in front of it when it leaves the host. |
| Operator key | `ROBINHOOD_CHAIN_PRIVATE_KEY` is read from the environment, parsed as a 32-byte hex key, and turned into a viem account only when `LIVE=1`. It is not logged or written to the data directory. | secp256k1 ECDSA, quantum-vulnerable on the IR 8547 dates. Only an Ethereum protocol change (for example account abstraction with a post-quantum verifier) can move account keys. |

Dates that apply: NIST IR 8547 (final, October 2026) deprecates quantum-vulnerable signatures and key establishment (RSA, ECDSA, EdDSA, ECDH) after 2030 and disallows them after 2035, and disallows 112-bit symmetric ciphers in 2030. CNSA 2.0 requires quantum-resistant algorithms in new US National Security System acquisitions from 2027-01-01. AES-256 and SHA-256 or stronger keep their security margin against quantum search.

Report a weakness in this section the same way as any other vulnerability. To re-run the scan: `node scripts/pq-scan.mjs <path-to-this-repo>` from [nirholas/three.ws](https://github.com/nirholas/three.ws).
<!-- pq-crypto:end -->
