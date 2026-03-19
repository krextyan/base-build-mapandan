// ─────────────────────────────────────────────────────────────────────────────
// useWallet — MetaMask / ethers.js integration hook
// Handles: connect, disconnect, network switch, balance, and signer
// ─────────────────────────────────────────────────────────────────────────────
import { useState, useEffect, useCallback, createContext, useContext } from 'react'
import { ethers } from 'ethers'
import toast from 'react-hot-toast'

// Base Sepolia testnet (Chain ID: 84532)
// You can also use Ethereum Sepolia (11155111)
export const TARGET_CHAIN = {
  id: '0x14a34',           // 84532 in hex
  name: 'Base Sepolia',
  rpcUrl: 'https://sepolia.base.org',
  blockExplorer: 'https://sepolia-explorer.base.org',
  currency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
}

const WalletContext = createContext(null)

export function WalletProvider({ children }) {
  const wallet = useWalletState()
  return <WalletContext.Provider value={wallet}>{children}</WalletContext.Provider>
}

export function useWallet() {
  return useContext(WalletContext)
}

function useWalletState() {
  const [address, setAddress]           = useState(null)
  const [provider, setProvider]         = useState(null)
  const [signer, setSigner]             = useState(null)
  const [chainId, setChainId]           = useState(null)
  const [balance, setBalance]           = useState('0')
  const [isConnecting, setIsConnecting] = useState(false)
  const [isCorrectChain, setIsCorrectChain] = useState(false)

  // ── Auto-reconnect on page load ──
  useEffect(() => {
    if (typeof window.ethereum !== 'undefined') {
      window.ethereum.request({ method: 'eth_accounts' }).then(accounts => {
        if (accounts.length > 0) reconnectSilent()
      })

      window.ethereum.on('accountsChanged', handleAccountsChanged)
      window.ethereum.on('chainChanged',    handleChainChanged)
    }
    return () => {
      if (window.ethereum?.removeListener) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
        window.ethereum.removeListener('chainChanged',    handleChainChanged)
      }
    }
  }, [])

  const handleAccountsChanged = (accounts) => {
    if (accounts.length === 0) {
      disconnect()
    } else {
      setAddress(accounts[0])
      fetchBalance(accounts[0])
    }
  }

  const handleChainChanged = (newChainId) => {
    setChainId(newChainId)
    setIsCorrectChain(newChainId.toLowerCase() === TARGET_CHAIN.id.toLowerCase())
    window.location.reload() // safest approach on chain change
  }

  async function reconnectSilent() {
    try {
      const _provider = new ethers.BrowserProvider(window.ethereum)
      const _signer   = await _provider.getSigner()
      const _address  = await _signer.getAddress()
      const network   = await _provider.getNetwork()
      const _chainId  = '0x' + network.chainId.toString(16)

      setProvider(_provider)
      setSigner(_signer)
      setAddress(_address)
      setChainId(_chainId)
      setIsCorrectChain(_chainId.toLowerCase() === TARGET_CHAIN.id.toLowerCase())
      fetchBalance(_address, _provider)
    } catch (e) {
      // silent fail
    }
  }

  const connect = useCallback(async () => {
    if (typeof window.ethereum === 'undefined') {
      // Bypass: Guest Mode for users without MetaMask
      toast('MetaMask not found. Entering Guest Mode 👻', { icon: '🎮' })
      const guestAddr = '0xGuestUser000000000000000000000000000000001'
      setAddress(guestAddr)
      setChainId(TARGET_CHAIN.id)
      setIsCorrectChain(true)
      return
    }

    setIsConnecting(true)
    try {
      const _provider = new ethers.BrowserProvider(window.ethereum)

      // Request accounts
      await _provider.send('eth_requestAccounts', [])

      const _signer  = await _provider.getSigner()
      const _address = await _signer.getAddress()
      const network  = await _provider.getNetwork()
      const _chainId = '0x' + network.chainId.toString(16)

      setProvider(_provider)
      setSigner(_signer)
      setAddress(_address)
      setChainId(_chainId)
      setIsCorrectChain(_chainId.toLowerCase() === TARGET_CHAIN.id.toLowerCase())
      fetchBalance(_address, _provider)

      toast.success('Wallet connected! 🎉')

      // Suggest switching if wrong chain
      if (_chainId.toLowerCase() !== TARGET_CHAIN.id.toLowerCase()) {
        toast('Switch to Base Sepolia for full functionality', { icon: '⚠️' })
      }
    } catch (err) {
      if (err.code === 4001) {
        toast.error('Connection rejected by user.')
      } else {
        toast.error(`Failed to connect: ${err.message}`)
      }
    } finally {
      setIsConnecting(false)
    }
  }, [])

  const disconnect = useCallback(() => {
    setAddress(null)
    setProvider(null)
    setSigner(null)
    setChainId(null)
    setBalance('0')
    setIsCorrectChain(false)
    toast('Wallet disconnected.', { icon: '👋' })
  }, [])

  const switchChain = useCallback(async () => {
    if (!window.ethereum) return
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: TARGET_CHAIN.id }],
      })
    } catch (err) {
      // Chain not added yet – add it
      if (err.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: TARGET_CHAIN.id,
              chainName: TARGET_CHAIN.name,
              rpcUrls: [TARGET_CHAIN.rpcUrl],
              blockExplorerUrls: [TARGET_CHAIN.blockExplorer],
              nativeCurrency: TARGET_CHAIN.currency,
            }],
          })
        } catch (addErr) {
          toast.error('Failed to add network.')
        }
      }
    }
  }, [])

  async function fetchBalance(addr, _provider) {
    try {
      const prov = _provider || provider
      if (!prov || !addr) return
      const bal = await prov.getBalance(addr)
      setBalance(ethers.formatEther(bal))
    } catch {
      // ignore
    }
  }

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : null

  return {
    address,
    shortAddress,
    provider,
    signer,
    chainId,
    balance,
    isConnecting,
    isCorrectChain,
    isConnected: !!address,
    connect,
    disconnect,
    switchChain,
  }
}
