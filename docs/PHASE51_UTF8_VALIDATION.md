# UTF-8 transport validation

The integration retains the UTF-8 byte-to-event contract and fail-incomplete behavior from the development ancestry. Body bytes are assembled before strict decoding; invalid UTF-8 cannot consume delivery identity or commit partial state. Journal/wire mismatch remains an incomplete recording, never a successful capture.

Automated tests in tests/server.test.mjs and the transport/journal suites use synthetic inputs. Private session identifiers and historical capture hashes are not repeated here. Original local evidence remains in the development history. No game attachment is part of these tests.
