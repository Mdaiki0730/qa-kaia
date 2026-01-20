// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.31;

/// @title CLZ Test Contract
/// @notice Contract to test the CLZ (Count Leading Zeros) opcode (0x1e)
/// @dev Uses raw bytecode to execute CLZ opcode since Solidity doesn't support it yet
contract CLZ {
    /// @dev Count leading zeros using the CLZ opcode
    /// @param x The input value
    /// @return r The number of leading zero bits. Returns 256 if x is zero.
    function clz(uint256 x) public pure returns (uint256 r) {
        /// @solidity memory-safe-assembly
        assembly {
            let leadingZeros := clz(x)
            r := leadingZeros
        }
    }
}

