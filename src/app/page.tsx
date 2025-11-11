'use client'

import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import MemoStorageABI from './MemoStorage.json'

// ✅ TypeScript가 window.ethereum을 인식하도록 선언
declare global {
  interface Window {
    ethereum?: any
  }
}

const MemoDApp = () => {
  const [account, setAccount] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [memos, setMemos] = useState<any[]>([])
  const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS!
  const contractABI = MemoStorageABI

  // 🪙 MetaMask 연결
  async function connectWallet() {
    if (window.ethereum) {
      try {
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts',
        })
        setAccount(accounts[0])
      } catch (error) {
        console.error('지갑 연결 실패:', error)
      }
    } else {
      alert('⚠️ MetaMask를 설치해주세요.')
    }
  }

  // ✍️ 메모 추가
  async function addMemo() {
    if (!message) return alert('메시지를 입력하세요!')
    if (!window.ethereum) return alert('MetaMask가 필요합니다.')

    const provider = new ethers.BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    const contract = new ethers.Contract(contractAddress, contractABI, signer)

    try {
      const tx = await contract.addMemo(message)
      await tx.wait()
      setMessage('')
      fetchMemos()
    } catch (error) {
      console.error('트랜잭션 실패:', error)
    }
  }

  // 📦 메모 불러오기
  async function fetchMemos() {
    if (!window.ethereum) return

    const provider = new ethers.BrowserProvider(window.ethereum)
    const contract = new ethers.Contract(contractAddress, contractABI, provider)

    try {
      const data = await contract.getMemos()
      setMemos(data)
    } catch (error) {
      console.error('메모 불러오기 실패:', error)
    }
  }

  useEffect(() => {
    if (account) fetchMemos()
  }, [account])

  // 🌈 스타일 정의
  const containerStyle: React.CSSProperties = {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
    fontFamily: 'Inter, sans-serif',
  }

  const cardStyle: React.CSSProperties = {
    background: 'white',
    borderRadius: '20px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
    padding: '40px',
    width: '90%',
    maxWidth: '600px',
    textAlign: 'center',
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px',
    borderRadius: '10px',
    border: '1px solid #ccc',
    fontSize: '16px',
    resize: 'none',
    marginBottom: '12px',
  }

  const buttonStyle: React.CSSProperties = {
    background: '#6366f1',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    padding: '12px 24px',
    fontSize: '15px',
    cursor: 'pointer',
    transition: 'background 0.2s ease',
  }

  const memoItemStyle: React.CSSProperties = {
    background: '#f9fafb',
    borderRadius: '12px',
    padding: '14px',
    marginBottom: '10px',
    textAlign: 'left',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
  }

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h2 className="text-xl font-semibold mb-4" style={{ color: '#1f2937' }}>
          정보보호학과 92313398 서지영
        </h2>
        <br />
        <h1 style={{ color: '#111827', marginBottom: '10px' }}>
          📝 블록체인 메모장
        </h1>
        <p style={{ color: '#6b7280', marginBottom: '25px' }}>
          당신의 메모를 블록체인에 안전하게 저장하세요.
        </p>

        {!account ? (
          <button style={buttonStyle} onClick={connectWallet}>
            💳 MetaMask 연결
          </button>
        ) : (
          <>
            <p style={{ fontSize: '14px', color: '#4b5563' }}>
              연결된 지갑:{' '}
              <b>
                {account.slice(0, 6)}...{account.slice(-4)}
              </b>
            </p>
            <textarea
              placeholder="메모를 입력하세요..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '10px',
                border: '1px solid #ccc',
                fontSize: '16px',
                resize: 'none',
                marginBottom: '12px',
                color: '#000000', // ✅ 입력 글씨 검정색
                backgroundColor: '#ffffff', // 흰 배경 유지
              }}
            />

            <button
              style={{ ...buttonStyle, width: '100%' }}
              onMouseEnter={(e) =>
                ((e.target as HTMLButtonElement).style.background = '#4f46e5')
              }
              onMouseLeave={(e) =>
                ((e.target as HTMLButtonElement).style.background = '#6366f1')
              }
              onClick={addMemo}
            >
              📤 블록체인에 저장
            </button>
          </>
        )}

        <hr
          style={{
            margin: '30px 0',
            border: 'none',
            borderTop: '1px solid #e5e7eb',
          }}
        />

        <h3 style={{ marginBottom: '15px', color: '#374151' }}>
          📚 저장된 메모
        </h3>

        {memos.length === 0 ? (
          <p style={{ color: '#9ca3af' }}>아직 저장된 메모가 없습니다.</p>
        ) : (
          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {memos.map((m, i) => (
              <div key={i} style={memoItemStyle}>
                <p style={{ color: '#111827', marginBottom: '5px' }}>
                  {m.message}
                </p>
                <small style={{ color: '#6b7280' }}>
                  ✍️ {m.writer.slice(0, 6)}...{m.writer.slice(-4)} <br />
                  🕒 {new Date(Number(m.timestamp) * 1000).toLocaleString()}
                </small>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MemoDApp
