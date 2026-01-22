# MODEXP Precompile Tests (EIP-7823)

This directory contains tests for EIP-7823: Set upper bounds for MODEXP.

## Overview

EIP-7823 introduces an upper bound on the inputs of the MODEXP precompile (EIP-198). Each input field (BASE, EXPONENT, MODULUS) is restricted to a maximum of 8192 bits (1024 bytes).

## Test Structure

- `01_setup.ts` - Deploys the MODEXP test contract
- `02_run_tests.ts` - Runs test cases to verify EIP-7823 bounds

## Test Cases

The test suite includes:

1. **Valid cases (within limits)**:
   - Common use cases: 32 bytes
   - Edge case: base exactly 1024 bytes (8192 bits)
   - Edge case: exponent exactly 1024 bytes (8192 bits)
   - Edge case: modulus exactly 1024 bytes (8192 bits)

2. **Invalid cases (exceeding limits)**:
   - Base exceeding 1024 bytes
   - Exponent exceeding 1024 bytes
   - Modulus exceeding 1024 bytes

## Running Tests

1. Deploy the test contract:
   ```bash
   npx hardhat run script/modexp/osaka/01_setup.ts --network <network>
   ```

2. Run the tests:
   ```bash
   npx hardhat run script/modexp/osaka/02_run_tests.ts --network <network>
   ```

## Specification

According to EIP-7823:
- Each length input (length_of_BASE, length_of_EXPONENT, length_of_MODULUS) MUST be ≤ 8192 bits (1024 bytes)
- If any input exceeds the limit, the precompile execution stops, returns an error, and consumes all gas

