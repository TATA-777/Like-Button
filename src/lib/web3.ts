import { BrowserProvider, Contract, Eip1193Provider } from 'ethers'
import ABI from './LikeButton.json' // <-- 배열 형태 ABI 그대로 import
import { contractAddress, chainId } from './constants'

// 체인ID 숫자를 0xHEX 문자열로 변환
const hexChainId = '0x' + chainId.toString(16)

export const CHAIN_PARAMS = {
  chainId: hexChainId,
  chainName: 'Sepolia',
  nativeCurrency: { name: 'SepoliaETH', symbol: 'ETH', decimals: 18 },
  rpcUrls: ['https://sepolia.drpc.org', 'https://rpc.sepolia.org'],
  blockExplorerUrls: ['https://sepolia.etherscan.io'],
}

export async function getProvider() {
  const eth = (window as any).ethereum as Eip1193Provider | undefined
  if (!eth) throw new Error('MetaMask가 필요합니다.')
  return new BrowserProvider(eth)
}

export async function ensureCorrectChain(eth: any) {
  const current = await eth.request({ method: 'eth_chainId' })
  if (current !== CHAIN_PARAMS.chainId) {
    try {
      await eth.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: CHAIN_PARAMS.chainId }],
      })
    } catch (e: any) {
      // 네트워크가 없으면 추가
      if (e?.code === 4902) {
        await eth.request({
          method: 'wallet_addEthereumChain',
          params: [CHAIN_PARAMS],
        })
      } else {
        throw e
      }
    }
  }
}

export async function connectWallet(): Promise<string> {
  const eth = (window as any).ethereum as Eip1193Provider | undefined
  if (!eth) throw new Error('MetaMask가 필요합니다.')
  await ensureCorrectChain(eth)
  const accounts: string[] = await eth.request({
    method: 'eth_requestAccounts',
  })
  return accounts[0]
}

export async function getReadContract() {
  if (!contractAddress?.startsWith('0x')) {
    throw new Error('컨트랙트 주소가 올바르지 않습니다.')
  }
  const provider = await getProvider()
  // ABI는 배열 그대로 전달 (.abi 사용하지 않음)
  return new Contract(contractAddress, ABI as any, provider)
}

export async function getWriteContract() {
  if (!contractAddress?.startsWith('0x')) {
    throw new Error('컨트랙트 주소가 올바르지 않습니다.')
  }
  const provider = await getProvider()
  const signer = await provider.getSigner()
  return new Contract(contractAddress, ABI as any, signer)
}
