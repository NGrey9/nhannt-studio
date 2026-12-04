// Live Gno.land TM2 JSON-RPC (abci_query vm/qrender + /status) & Adena Wallet client.

export const DEFAULT_ONYX_RPC = 'https://rpc.onyx.testnets.gno.land';
export const DEFAULT_MATH_PKG_PATH = 'gno.land/p/g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq/pactmath';
export const DEFAULT_REALM_PATH = 'gno.land/r/g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq/escrow';
export const LIVE_GNOWEB_URL = 'https://onyx.testnets.gno.land/r/g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq/escrow';
export const LIVE_MATH_GNOWEB_URL = 'https://onyx.testnets.gno.land/p/g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq/pactmath';
export const LIVE_EXPLORER_URL =
  'https://gnoscan.io/realms/details?path=gno.land/r/g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq/escrow&type=onyx';

export interface ChainStatus {
  online: boolean;
  network: string;
  height: number;
  version: string;
  rpcUrl: string;
  error?: string;
}

export interface AdenaAccount {
  address: string;
  coins: string;
  chainId: string;
}

declare global {
  interface Window {
    adena?: {
      AddEstablish: (name: string) => Promise<{ code: number; status: string; message?: string }>;
      GetAccount: () => Promise<{
        code: number;
        status: string;
        data?: { address: string; coins: string; chainId?: string };
      }>;
      DoContract: (req: {
        messages: Array<{
          type: string;
          value: {
            caller: string;
            send: string;
            pkg_path: string;
            func: string;
            args: string[];
          };
        }>;
        gasFee?: number;
        gasWanted?: number;
        memo?: string;
      }) => Promise<{ code: number; status: string; message?: string; data?: { hash?: string } }>;
    };
  }
}

function toHex(str: string): string {
  const bytes = new TextEncoder().encode(str);
  return (
    '0x' +
    Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  );
}

function decodeBase64Utf8(b64: string): string {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export async function fetchChainStatus(rpcUrl: string): Promise<ChainStatus> {
  const base = rpcUrl.replace(/\/+$/, '');
  try {
    const res = await fetch(`${base}/status`, { method: 'GET' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const ni = json?.result?.node_info;
    const si = json?.result?.sync_info;
    return {
      online: true,
      network: ni?.network || 'unknown',
      height: Number(si?.latest_block_height || 0),
      version: ni?.version || 'v1.0.0-rc.0',
      rpcUrl: base,
    };
  } catch (err) {
    return {
      online: false,
      network: 'unreachable',
      height: 0,
      version: '-',
      rpcUrl: base,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function queryVmRender(rpcUrl: string, realmPath: string, route: string): Promise<{ data?: string; error?: string }> {
  const base = rpcUrl.replace(/\/+$/, '');
  const payload = `${realmPath}:${route}`;
  const url = `${base}/abci_query?path=%22vm/qrender%22&data=${toHex(payload)}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const resp = json?.result?.response;
    const rb = resp?.ResponseBase || resp;
    if (rb?.Data) {
      return { data: decodeBase64Utf8(rb.Data) };
    }
    return {
      error: rb?.Log || rb?.Error?.['@type'] || 'Realm not deployed at this path on selected RPC yet.',
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'RPC query failed' };
  }
}

export function hasAdenaWallet(): boolean {
  return typeof window !== 'undefined' && Boolean(window.adena);
}

export async function connectAdena(): Promise<{ account?: AdenaAccount; error?: string }> {
  if (!hasAdenaWallet() || !window.adena) {
    return { error: 'Adena Wallet extension not detected. Install Adena or use Zero-Wallet Sandbox Mode.' };
  }
  try {
    await window.adena.AddEstablish('PactForge');
    const acc = await window.adena.GetAccount();
    if (!acc?.data?.address) {
      return { error: 'Could not read Adena account address.' };
    }
    return {
      account: {
        address: acc.data.address,
        coins: acc.data.coins || '0ugnot',
        chainId: acc.data.chainId || 'onyx-1',
      },
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Adena connection rejected.' };
  }
}

export async function callAdenaContract(params: {
  caller: string;
  pkgPath: string;
  func: string;
  args: string[];
  sendUgnot?: number;
  memo?: string;
}): Promise<{ hash?: string; error?: string }> {
  if (!hasAdenaWallet() || !window.adena) {
    return { error: 'Adena Wallet not installed.' };
  }
  try {
    const res = await window.adena.DoContract({
      messages: [
        {
          type: '/vm.m_call',
          value: {
            caller: params.caller,
            send: params.sendUgnot && params.sendUgnot > 0 ? `${params.sendUgnot}ugnot` : '',
            pkg_path: params.pkgPath,
            func: params.func,
            args: params.args,
          },
        },
      ],
      gasFee: 1_000_000,
      gasWanted: 25_000_000,
      memo: params.memo || 'PactForge',
    });
    if (res.code === 0 || res.status === 'success') {
      return { hash: res.data?.hash || 'broadcasted' };
    }
    return { error: res.message || `Adena tx rejected (code ${res.code})` };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Adena broadcast failed.' };
  }
}

export function buildGnokeyCallSnippet(params: {
  pkgPath: string;
  func: string;
  args: string[];
  sendUgnot?: number;
  chainId?: string;
  rpcUrl?: string;
  keyName?: string;
}): string {
  const lines = [
    'gnokey maketx call \\',
    `  -pkgpath "${params.pkgPath}" \\`,
    `  -func "${params.func}" \\`,
    ...params.args.map((a) => `  -args "${a.replace(/"/g, '\\"')}" \\`),
  ];
  if (params.sendUgnot && params.sendUgnot > 0) {
    lines.push(`  -send "${params.sendUgnot}ugnot" \\`);
  }
  lines.push(
    '  -gas-fee 1000000ugnot -gas-wanted 25000000 -max-deposit 5000000ugnot \\',
    `  -broadcast -chainid ${params.chainId || 'onyx-1'} \\`,
    `  -remote ${params.rpcUrl || DEFAULT_ONYX_RPC}:443 \\`,
    `  ${params.keyName || '<YOUR_KEY>'}`
  );
  return lines.join('\n');
}
