import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("KWNcoin", (m) => {
  const token = m.contract("Token", ["KWNcoin", "KWN", 100000n * BigInt(1e18)]);
  const newOwner = "0x2291d931e45E7D6a315394512AB5ddBaD1e0007c";
  m.call(token, "transferOwnership", [newOwner]);
  return { token };
});