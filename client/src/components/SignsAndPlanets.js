import React, { useEffect, useState } from 'react'

const signs = [
  { id: 1, english: 'Aries', marathi: 'मेष' },
  { id: 2, english: 'Taurus', marathi: 'वृषभ' },
  { id: 3, english: 'Gemini', marathi: 'मिथुन' },
  { id: 4, english: 'Cancer', marathi: 'कर्क' },
  { id: 5, english: 'Leo', marathi: 'सिंह' },
  { id: 6, english: 'Virgo', marathi: 'कन्या' },
  { id: 7, english: 'Libra', marathi: 'तुला' },
  { id: 8, english: 'Scorpio', marathi: 'वृश्चिक' },
  { id: 9, english: 'Sagittarius', marathi: 'धनु' },
  { id: 10, english: 'Capricorn', marathi: 'मकर' },
  { id: 11, english: 'Aquarius', marathi: 'कुंभ' },
  { id: 12, english: 'Pisces', marathi: 'मीन' }
]

const planets = [
  { english: 'Sun', marathi: 'सूर्य' },
  { english: 'Moon', marathi: 'चंद्र' },
  { english: 'Mercury', marathi: 'बुध' },
  { english: 'Venus', marathi: 'शुक्र' },
  { english: 'Mars', marathi: 'मंगल' },
  { english: 'Jupiter', marathi: 'गुरु' },
  { english: 'Saturn', marathi: 'शनि' },
  { english: 'Rahu', marathi: 'राहु' },
  { english: 'Ketu', marathi: 'केतू' }
]

const SignsAndPlanets = () => {
  const [activeTab, setActiveTab] = useState('signs')
  const [viewportWidth, setViewportWidth] = useState(() => (
    typeof window !== 'undefined' ? window.innerWidth : 1280
  ))

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const isMobile = viewportWidth <= 768
  const gridColumns = isMobile ? 'repeat(3, minmax(0, 1fr))' : 'repeat(6, minmax(0, 1fr))'
  const planetGridColumns = isMobile ? 'repeat(3, minmax(0, 1fr))' : 'repeat(5, minmax(0, 1fr))'

  return (
    <div style={{
      marginTop: '22px',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        boxShadow: '0 8px 24px rgba(102, 126, 234, 0.1)',
        border: '1px solid rgba(102, 126, 234, 0.14)',
        overflow: 'hidden'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: isMobile ? '10px 14px' : '12px 20px',
          borderBottom: '1px solid #eef0f7',
          backgroundColor: '#fafbff'
        }}>
          {[
            { key: 'signs', label: 'Zodiac Signs', color: '#4c51bf', bg: '#eef2ff' },
            { key: 'planets', label: 'Planets', color: '#d97706', bg: '#fffbeb' }
          ].map((tab) => {
            const isActive = activeTab === tab.key
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                style={{
                  padding: '6px 14px',
                  border: isActive ? `1px solid ${tab.color}40` : '1px solid transparent',
                  borderRadius: '8px',
                  backgroundColor: isActive ? tab.bg : 'transparent',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: isActive ? '700' : '500',
                  color: isActive ? tab.color : '#64748b',
                  transition: 'all 0.2s ease'
                }}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <div style={{ padding: isMobile ? '12px' : '16px 20px' }}>
          {activeTab === 'signs' && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: gridColumns,
              gap: '8px'
            }}>
              {signs.map((sign) => (
                <div
                  key={sign.id}
                  style={{
                    padding: '7px 8px',
                    border: '1px solid #c7d2fe',
                    borderRadius: '10px',
                    backgroundColor: '#f5f7ff',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    lineHeight: '1.25'
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: '700', color: '#334155' }}>
                    <span style={{ color: '#667eea', marginRight: '4px' }}>{sign.id}.</span>
                    {sign.english}
                  </div>
                  <div style={{ fontSize: '11px', color: '#4c51bf', fontWeight: '500', marginTop: '2px' }}>
                    ({sign.marathi})
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'planets' && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: planetGridColumns,
              gap: '8px'
            }}>
              {planets.map((planet) => (
                <div
                  key={planet.english}
                  style={{
                    padding: '7px 8px',
                    border: '1px solid #fde68a',
                    borderRadius: '10px',
                    backgroundColor: '#fffbeb',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    lineHeight: '1.25'
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: '700', color: '#334155' }}>
                    {planet.english}
                  </div>
                  <div style={{ fontSize: '11px', color: '#d97706', fontWeight: '500', marginTop: '2px' }}>
                    ({planet.marathi})
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SignsAndPlanets
