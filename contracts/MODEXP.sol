// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.31;

/// @title MODEXP Test Contract
/// @notice Contract to test the MODEXP precompile (EIP-198) with EIP-7823 bounds
/// @dev Calls the MODEXP precompile at address 0x05
contract MODEXP {
    /// @dev MODEXP precompile address
    address constant MODEXP_PRECOMPILE = address(0x05);

    /// @dev Call MODEXP precompile
    /// @param baseLength Length of BASE in bytes
    /// @param exponentLength Length of EXPONENT in bytes
    /// @param modulusLength Length of MODULUS in bytes
    /// @param base BASE value
    /// @param exponent EXPONENT value
    /// @param modulus MODULUS value
    /// @return success Whether the call succeeded
    /// @return result The result of MODEXP operation (if successful)
    function modexp(
        uint256 baseLength,
        uint256 exponentLength,
        uint256 modulusLength,
        bytes memory base,
        bytes memory exponent,
        bytes memory modulus
    ) public view returns (bool success, bytes memory result) {
        // Construct input according to EIP-198 format:
        // <length_of_BASE> <length_of_EXPONENT> <length_of_MODULUS> <BASE> <EXPONENT> <MODULUS>
        // Each length is 32 bytes (big-endian)
        bytes memory input = new bytes(96 + base.length + exponent.length + modulus.length);
        uint256 ptr;
        
        /// @solidity memory-safe-assembly
        assembly {
            // Write baseLength (32 bytes, big-endian)
            ptr := add(input, 32)
            mstore(ptr, baseLength)
            // Write exponentLength (32 bytes, big-endian)
            ptr := add(ptr, 32)
            mstore(ptr, exponentLength)
            // Write modulusLength (32 bytes, big-endian)
            ptr := add(ptr, 32)
            mstore(ptr, modulusLength)
        }
        
        // Copy base, exponent, and modulus
        for (uint256 i = 0; i < base.length; i++) {
            input[96 + i] = base[i];
        }
        for (uint256 i = 0; i < exponent.length; i++) {
            input[96 + base.length + i] = exponent[i];
        }
        for (uint256 i = 0; i < modulus.length; i++) {
            input[96 + base.length + exponent.length + i] = modulus[i];
        }

        // Call the precompile
        (success, result) = MODEXP_PRECOMPILE.staticcall(input);
    }

    /// @dev Call MODEXP precompile with raw input
    /// @param input Raw input bytes in EIP-198 format
    /// @return success Whether the call succeeded
    /// @return result The result of MODEXP operation (if successful)
    function modexpRaw(bytes memory input) public view returns (bool success, bytes memory result) {
        (success, result) = MODEXP_PRECOMPILE.staticcall(input);
    }
}

