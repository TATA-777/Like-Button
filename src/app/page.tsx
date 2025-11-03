'use client'

import { useEffect, useState } from 'react'
import { connectWallet, getReadContract, getWriteContract } from '@/lib/web3'

export default function Page() {
  const [hasMM, setHasMM] = useState<boolean>(false)
  const [account, setAccount] = useState<string>('')
  const [likes, setLikes] = useState<string>('0')
  const [hasLiked, setHasLiked] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(false)
  const [msg, setMsg] = useState<string>('')

  async function refresh(target?: string) {
    try {
      const read = await getReadContract()
      const total = await read.likes()
      setLikes(total.toString())
      const addr = target ?? account
      if (addr) {
        const hl = await read.hasLiked(addr)
        setHasLiked(hl)
      }
    } catch (e: any) {
      setMsg(e?.message ?? String(e))
    }
  }

  async function onConnect() {
    try {
      const acc = await connectWallet()
      setAccount(acc)
      setMsg('지갑 연결 완료')
      await refresh(acc)
    } catch (e: any) {
      setMsg(e?.message ?? String(e))
    }
  }

  async function onLike() {
    try {
      setLoading(true)
      setMsg('트랜잭션 전송 중...')
      const write = await getWriteContract()
      const tx = await write.like()
      setMsg('확정 대기 중...')
      await tx.wait()
      setMsg('좋아요 성공!')
      await refresh()
    } catch (e: any) {
      setMsg(e?.message ?? String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const eth = (window as any).ethereum
    setHasMM(!!eth)
    if (!eth) return
    const handle = () => location.reload()
    eth.on?.('accountsChanged', handle)
    eth.on?.('chainChanged', handle)
    return () => {
      eth.removeListener?.('accountsChanged', handle)
      eth.removeListener?.('chainChanged', handle)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [account])

  const disabled = !account || hasLiked || loading
  const disabledReason = !account
    ? '지갑 미연결'
    : hasLiked
    ? '이미 좋아요 완료'
    : loading
    ? '전송 중'
    : ''

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: '#f9fafb',
        fontFamily: 'system-ui, sans-serif',
        color: '#111', // ✅ 전체 기본 글자색 진한 검정
      }}
    >
      <div
        style={{
          width: 420,
          background: 'white',
          borderRadius: 16,
          padding: 24,
          boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
          textAlign: 'center',
        }}
      >
        <h1 style={{ marginBottom: 8, color: '#000' }}>👍 Like Button </h1>
        <p style={{ marginBottom: 4, color: '#000' }}>
          정보보호학과 92313506 이서진
        </p>
        <p style={{ marginBottom: 4, color: '#000' }}>
          지갑당 한 번만 좋아요를 누를 수 있어요
        </p>
        <p style={{ marginBottom: 16, color: '#111' }}>(Sepolia)</p>

        {!hasMM && (
          <p style={{ color: '#b91c1c', marginBottom: 12 }}>
            MetaMask가 설치된 브라우저(예: Chrome)로 열어주세요.
          </p>
        )}

        {account ? (
          <p style={{ fontSize: 13, color: '#111', marginBottom: 12 }}>
            연결된 지갑: <b>{account}</b>
          </p>
        ) : (
          <button
            onClick={onConnect}
            style={{
              marginBottom: 16,
              padding: '10px 16px',
              borderRadius: 8,
              border: 'none',
              background: '#16a34a',
              color: 'white',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            MetaMask 연결
          </button>
        )}

        <p style={{ color: '#000' }}>
          총 좋아요 수: <b>{likes}</b>
        </p>
        <p style={{ color: '#000' }}>
          내 상태: <b>{hasLiked ? '이미 좋아요 완료' : '아직 안눌렀음'}</b>
        </p>

        <button
          onClick={onLike}
          disabled={disabled}
          style={{
            marginTop: 16,
            padding: '10px 16px',
            borderRadius: 8,
            border: 'none',
            background: disabled ? '#9ca3af' : '#3b82f6',
            color: 'white',
            cursor: disabled ? 'not-allowed' : 'pointer',
            fontWeight: 600,
          }}
        >
          {hasLiked
            ? '이미 눌렀습니다'
            : loading
            ? '전송 중...'
            : '좋아요 누르기'}
        </button>

        {disabled && !loading && (
          <p style={{ marginTop: 8, fontSize: 12, color: '#222' }}>
            비활성 사유: {disabledReason}
          </p>
        )}

        {msg && (
          <p
            style={{
              marginTop: 16,
              fontSize: 13,
              background: '#f3f4f6',
              padding: 10,
              borderRadius: 8,
              color: '#000', // ✅ 메시지도 검정
            }}
          >
            {msg}
          </p>
        )}
      </div>
    </main>
  )
}
