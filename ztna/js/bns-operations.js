 // Registry operations for the Perimeter Manager application
import * as wallet from './wallet.js';
import bnsContractAbi from './bns-abi.js';

async function call(method, args) {
    const chain = await wallet.getCurrentChain();
    const bnsAddress = chain?.bns;
    if (!bnsAddress) {
        return null;
    }
    return await wallet.call(bnsContractAbi, bnsAddress, method, args);
}

// async function send(method, args) {
//     let bnsAddress = (await wallet.getCurrentChain()).bns;
//     return await wallet.send(bnsContractAbi, bnsAddress, method, args);
// }

export async function getBnsVersion() {
  return await call('Version', []);
}

export async function resolveName(name) {
  if (typeof name !== 'string') {
    return null;
  }
  const normalized = name.trim().toLowerCase().replace(/\.diode$/, '');
  // Check if the name is valid
  // Only characters a-z, 0-9, and - are allowed
  if (!/^[a-z0-9-]+$/.test(normalized)) {
    return null;
  }
  if (normalized.length <= 7 || normalized.length > 32 || normalized.startsWith('-') || normalized.endsWith('-')) {
    return null;
  }
  let result = await call('Resolve', [normalized]);
  if (!result || result === "0x0000000000000000000000000000000000000000") {
    return null;
  }
  return result;
}
