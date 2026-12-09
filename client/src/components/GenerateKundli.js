import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAuthHeaders, logoutUser } from '../utils/auth'
import SignsAndPlanets from './SignsAndPlanets'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000'

const YOGA_CARD_PALETTES = [
  { bg: '#faf5ff', border: '#e9d5ff', accent: '#7c3aed', text: '#5b21b6', btnBg: '#ede9fe' },
  { bg: '#f0f9ff', border: '#bae6fd', accent: '#0284c7', text: '#075985', btnBg: '#e0f2fe' },
  { bg: '#f0fdf4', border: '#bbf7d0', accent: '#16a34a', text: '#166534', btnBg: '#dcfce7' },
  { bg: '#fffbeb', border: '#fde68a', accent: '#d97706', text: '#92400e', btnBg: '#fef3c7' },
  { bg: '#fff1f2', border: '#fecdd3', accent: '#e11d48', text: '#9f1239', btnBg: '#ffe4e6' },
  { bg: '#f0fdfa', border: '#99f6e4', accent: '#0d9488', text: '#115e59', btnBg: '#ccfbf1' },
  { bg: '#fff7ed', border: '#fed7aa', accent: '#ea580c', text: '#9a3412', btnBg: '#ffedd5' }
]

const GenerateKundli = () => {
  const navigate = useNavigate()
  const [viewportWidth, setViewportWidth] = useState(() => (
    typeof window !== 'undefined' ? window.innerWidth : 1280
  ))
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    hour: '',
    minute: '',
    place: ''
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [chartData, setChartData] = useState(null)
  const [kundliDataResult, setKundliDataResult] = useState(null)
  const [activeTab, setActiveTab] = useState('chart')
  const [exaltationLoading, setExaltationLoading] = useState(false)
  const [aspectsLoading, setAspectsLoading] = useState(false)
  const [dashaLoading, setDashaLoading] = useState(false)
  const [dashaData, setDashaData] = useState(null)
  const [janmaksharLoading, setJanmaksharLoading] = useState(false)
  const [janmaksharData, setJanmaksharData] = useState(null)
  const [yogasLoading, setYogasLoading] = useState(false)
  const [yogasData, setYogasData] = useState(null)
  const [yogaLanguage, setYogaLanguage] = useState('mr')
  const [selectedYogaForExplain, setSelectedYogaForExplain] = useState(null)
  const [pdfGenerating, setPdfGenerating] = useState(false)
  const [pdfStatus, setPdfStatus] = useState(null)
  const [pdfExportData, setPdfExportData] = useState(null)
  const [showSavedPdfs, setShowSavedPdfs] = useState(false)
  const [savedPdfs, setSavedPdfs] = useState([])
  const [savedPdfsLoading, setSavedPdfsLoading] = useState(false)
  const [savedPdfsError, setSavedPdfsError] = useState('')
  const [downloadingPdfId, setDownloadingPdfId] = useState(null)
  const [lastFormData, setLastFormData] = useState(null)
  const [locationData, setLocationData] = useState(null)
  const [locationSuggestions, setLocationSuggestions] = useState([])
  const [suggestionsLoading, setSuggestionsLoading] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [selectedLocationSuggestion, setSelectedLocationSuggestion] = useState(null)
  const isMobile = viewportWidth <= 768
  const isSmallMobile = viewportWidth <= 480

  useEffect(() => {
    if (!selectedYogaForExplain) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedYogaForExplain(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedYogaForExplain])

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth)

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  useEffect(() => {
    if (!selectedYogaForExplain) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedYogaForExplain(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedYogaForExplain])

  useEffect(() => {
    const placeQuery = formData.place.trim()

    if (placeQuery.length < 2) {
      setLocationSuggestions([])
      setShowSuggestions(false)
      setSuggestionsLoading(false)
      return
    }

    if (selectedLocationSuggestion && placeQuery === selectedLocationSuggestion.name) {
      setShowSuggestions(false)
      return
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(async () => {
      setSuggestionsLoading(true)

      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/location-suggestions?place=${encodeURIComponent(placeQuery)}`, {
          signal: controller.signal
        })

        if (!response.ok) {
          throw new Error('Failed to fetch place suggestions')
        }

        const data = await response.json()
        const suggestions = data.suggestions || []
        setLocationSuggestions(suggestions)
        setShowSuggestions(suggestions.length > 0)
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Suggestion Error:', err)
          setLocationSuggestions([])
          setShowSuggestions(false)
        }
      } finally {
        if (!controller.signal.aborted) {
          setSuggestionsLoading(false)
        }
      }
    }, 350)

    return () => {
      controller.abort()
      clearTimeout(timeoutId)
    }
  }, [formData.place, selectedLocationSuggestion])

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }))

    if (name === 'place') {
      setSelectedLocationSuggestion(null)
      setLocationData(null)
    }
  }

  const handleSuggestionSelect = (suggestion) => {
    setFormData((prev) => ({
      ...prev,
      place: suggestion.name
    }))
    setSelectedLocationSuggestion(suggestion)
    setLocationSuggestions([])
    setShowSuggestions(false)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setChartData(null)
    setKundliDataResult(null)
    setDashaData(null)
    setJanmaksharData(null)
    setYogasData(null)
    setSelectedYogaForExplain(null)
    setPdfStatus(null)
    setShowSavedPdfs(false)
    setActiveTab('chart')

    try {
      let resolvedLocation = selectedLocationSuggestion

      if (!resolvedLocation) {
        const locationResponse = await fetch(`${API_BASE_URL}/api/v1/location`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            place: formData.place
          })
        })

        if (!locationResponse.ok) {
          throw new Error('Failed to fetch location')
        }

        resolvedLocation = await locationResponse.json()
      }

      // console.log('Location Data:', locationData)

      // Parse date to get day, month, year
      const [year, month, day] = formData.date.split('-')

      // Second API call to generate kundli
      const kundliResponse = await fetch(`${API_BASE_URL}/api/v1/generate-kundli`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          day: parseInt(day),
          month: parseInt(month),
          year: parseInt(year),
          hour: parseInt(formData.hour),
          min: parseInt(formData.minute),
          lat: resolvedLocation.lat,
          lon: resolvedLocation.lon
        })
      })




      if (!kundliResponse.ok) {
        throw new Error('Failed to generate Kundli')
      }

      const kundliData = await kundliResponse.json()
      // console.log('Kundli Data:', kundliData)

      if (kundliData.success) {
        setChartData(kundliData)
      } else {
        throw new Error('Failed to generate birth chart')
      }

      // Store form data and location for later use
      setLastFormData({
        day: parseInt(day),
        month: parseInt(month),
        year: parseInt(year),
        hour: parseInt(formData.hour),
        minute: parseInt(formData.minute)
      })
      setLocationData(resolvedLocation)

    } catch (err) {
      console.error('Error:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleExaltationTab = async () => {
    // console.log("tab clikced");

    if (activeTab === 'exaltation') return
    // console.log("here");

    setActiveTab('exaltation')

    // console.log("kundliDataResult",kundliDataResult);


    if (kundliDataResult) return // Already loaded

    if (!lastFormData || !locationData) {
      setError('Please generate Kundli first')
      return
    }
    // console.log("tr");


    setExaltationLoading(true)
    try {
      const kundliDataResponse = await fetch(`${API_BASE_URL}/api/v1/kundli-data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          day: lastFormData.day,
          month: lastFormData.month,
          year: lastFormData.year,
          hour: lastFormData.hour,
          min: lastFormData.minute,
          lat: locationData.lat,
          lon: locationData.lon
        })
      })

      if (!kundliDataResponse.ok) {
        throw new Error('Failed to fetch exaltation and debilitation data')
      }

      const kundliDataResult = await kundliDataResponse.json()
      // console.log('Kundli Data Result:', kundliDataResult)
      setKundliDataResult(kundliDataResult)
    } catch (err) {
      console.error('Error:', err)
      setError(err.message)
    } finally {
      setExaltationLoading(false)
    }
  }

  const handleAspectsTab = async () => {
    if (activeTab === 'aspects') return

    setActiveTab('aspects')

    if (kundliDataResult && kundliDataResult.data.aspects) return // Already loaded

    if (!lastFormData || !locationData) {
      setError('Please generate Kundli first')
      return
    }

    setAspectsLoading(true)
    try {
      const kundliDataResponse = await fetch(`${API_BASE_URL}/api/v1/kundli-data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          day: lastFormData.day,
          month: lastFormData.month,
          year: lastFormData.year,
          hour: lastFormData.hour,
          min: lastFormData.minute,
          lat: locationData.lat,
          lon: locationData.lon
        })
      })

      if (!kundliDataResponse.ok) {
        throw new Error('Failed to fetch aspects data')
      }

      const kundliDataResult = await kundliDataResponse.json()
      // console.log('Kundli Data Result:', kundliDataResult)
      setKundliDataResult(kundliDataResult)
    } catch (err) {
      console.error('Error:', err)
      setError(err.message)
    } finally {
      setAspectsLoading(false)
    }
  }

  const handleDashaTab = async () => {
    if (activeTab === 'dasha') return

    setActiveTab('dasha')

    if (dashaData) return // Already loaded

    if (!lastFormData || !locationData) {
      setError('Please generate Kundli first')
      return
    }

    setDashaLoading(true)
    try {
      const dashaResponse = await fetch(`${API_BASE_URL}/api/v1/dasha-data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          day: lastFormData.day,
          month: lastFormData.month,
          year: lastFormData.year,
          hour: lastFormData.hour,
          min: lastFormData.minute,
          lat: locationData.lat,
          lon: locationData.lon
        })
      })

      if (!dashaResponse.ok) {
        throw new Error('Failed to fetch dasha data')
      }

      const dashaResult = await dashaResponse.json()
      // console.log('Dasha Data Result:', dashaResult)
      setDashaData(dashaResult)
    } catch (err) {
      console.error('Error:', err)
      setError(err.message)
    } finally {
      setDashaLoading(false)
    }
  }

  const handleJanmaksharTab = async () => {
    if (activeTab === 'janmakshar') return

    setActiveTab('janmakshar')

    if (janmaksharData) return // Already loaded

    if (!lastFormData || !locationData) {
      setError('Please generate Kundli first')
      return
    }

    setJanmaksharLoading(true)
    try {
      const janmaksharResponse = await fetch(`${API_BASE_URL}/api/v1/birth-details`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          day: lastFormData.day,
          month: lastFormData.month,
          year: lastFormData.year,
          hour: lastFormData.hour,
          min: lastFormData.minute,
          lat: locationData.lat,
          lon: locationData.lon
        })
      })

      if (!janmaksharResponse.ok) {
        throw new Error('Failed to fetch janmakshar data')
      }

      const janmaksharResult = await janmaksharResponse.json()
      // console.log('Janmakshar Data Result:', janmaksharResult)
      setJanmaksharData(janmaksharResult)
    } catch (err) {
      console.error('Error:', err)
      setError(err.message)
    } finally {
      setJanmaksharLoading(false)
    }
  }

  const handleYogasTab = async () => {
    if (activeTab === 'yogas') return

    setActiveTab('yogas')

    if (yogasData) return // Already loaded

    if (!lastFormData || !locationData) {
      setError('Please generate Kundli first')
      return
    }

    setYogasLoading(true)
    try {
      const yogasResponse = await fetch(`${API_BASE_URL}/api/v1/kundli-data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          day: lastFormData.day,
          month: lastFormData.month,
          year: lastFormData.year,
          hour: lastFormData.hour,
          min: lastFormData.minute,
          lat: locationData.lat,
          lon: locationData.lon
        })
      })

      if (!yogasResponse.ok) {
        throw new Error('Failed to fetch yogas data')
      }

      const yogasResult = await yogasResponse.json()
      // console.log('Yogas Data Result:', yogasResult)
      setYogasData(yogasResult)
    } catch (err) {
      console.error('Error:', err)
      setError(err.message)
    } finally {
      setYogasLoading(false)
    }
  }

  const handleChartDownload = () => {
    if (!chartData?.svgRaw) {
      setError('No birth chart available to download')
      return
    }

    const svgBlob = new Blob([chartData.svgRaw], {
      type: 'image/svg+xml;charset=utf-8'
    })
    const downloadUrl = URL.createObjectURL(svgBlob)
    const link = document.createElement('a')
    const safeName = (formData.name || 'kundli').trim().replace(/[^a-z0-9]+/gi, '_')

    link.href = downloadUrl
    link.download = `${safeName || 'kundli'}_chart.svg`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(downloadUrl)
  }

  const fetchSavedPdfs = async () => {
    setSavedPdfsLoading(true)
    setSavedPdfsError('')
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/pdfs`, {
        method: 'GET',
        credentials: 'include',
        headers: getAuthHeaders()
      })
      const result = await response.json()
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to load saved PDFs')
      }
      setSavedPdfs(Array.isArray(result.pdfs) ? result.pdfs : [])
    } catch (err) {
      setSavedPdfsError(err.message || 'Failed to load saved PDFs')
    } finally {
      setSavedPdfsLoading(false)
    }
  }

  const handleToggleSavedPdfs = () => {
    const nextState = !showSavedPdfs
    setShowSavedPdfs(nextState)
    if (nextState) {
      fetchSavedPdfs()
    }
  }

  const handleDownloadSavedPdf = async (pdfItem) => {
    if (!pdfItem?._id) return
    setDownloadingPdfId(pdfItem._id)
    setSavedPdfsError('')
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/pdfs/${pdfItem._id}/download`, {
        method: 'GET',
        credentials: 'include',
        headers: getAuthHeaders()
      })
      if (!response.ok) {
        let errMessage = 'Failed to download PDF'
        try {
          const errJson = await response.json()
          errMessage = errJson.error || errMessage
        } catch (parseErr) {
          // ignore non-JSON error
        }
        throw new Error(errMessage)
      }

      const blob = await response.blob()
      const downloadUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = pdfItem.fileName || 'kundli_report.pdf'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(downloadUrl)
    } catch (err) {
      setSavedPdfsError(err.message || 'Failed to download PDF')
    } finally {
      setDownloadingPdfId(null)
    }
  }

  const parseSvgViewBox = (svgEl, fallbackSize = 500) => {
    const vbAttr = svgEl.getAttribute('viewBox')
    if (vbAttr) {
      const parts = vbAttr.trim().split(/[\s,]+/).map(Number)
      if (parts.length === 4 && parts.every((n) => Number.isFinite(n)) && parts[2] > 0 && parts[3] > 0) {
        return { x: parts[0], y: parts[1], w: parts[2], h: parts[3] }
      }
    }
    const rawW = svgEl.getAttribute('width') || ''
    const rawH = svgEl.getAttribute('height') || ''
    const w = rawW && !rawW.includes('%') ? parseFloat(rawW) : NaN
    const h = rawH && !rawH.includes('%') ? parseFloat(rawH) : NaN
    if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0) {
      return { x: 0, y: 0, w, h }
    }
    return { x: 0, y: 0, w: fallbackSize, h: fallbackSize }
  }

  const parseSvgDocument = (svgRaw) => {
    if (!svgRaw) return null
    try {
      const parser = new DOMParser()
      const doc = parser.parseFromString(svgRaw, 'image/svg+xml')
      const hasError = doc.querySelector('parsererror')
      if (!hasError) {
        const svgNode = doc.querySelector('svg')
        if (svgNode) return svgNode
      }
    } catch (e) {
      // fallback to HTML parsing below
    }
    const wrapper = document.createElement('div')
    wrapper.innerHTML = svgRaw
    return wrapper.querySelector('svg')
  }

  const prepareSvgForExport = (svgRaw, targetSize = 900) => {
    if (!svgRaw) return { serializedSvg: '', svgElement: null }
    let tempHost = null
    try {
      const parsedSvg = parseSvgDocument(svgRaw)
      if (!parsedSvg) return { serializedSvg: svgRaw, svgElement: null }

      tempHost = document.createElement('div')
      tempHost.style.position = 'fixed'
      tempHost.style.left = '-12000px'
      tempHost.style.top = '0'
      tempHost.style.width = `${targetSize}px`
      tempHost.style.height = `${targetSize}px`
      tempHost.style.opacity = '0'
      tempHost.style.pointerEvents = 'none'
      tempHost.style.zIndex = '-1'

      const liveSvg = document.importNode(parsedSvg, true)
      tempHost.appendChild(liveSvg)
      document.body.appendChild(tempHost)

      let vb = parseSvgViewBox(liveSvg)
      if (!liveSvg.getAttribute('viewBox') && typeof liveSvg.getBBox === 'function') {
        try {
          const bbox = liveSvg.getBBox()
          if (bbox && bbox.width > 0 && bbox.height > 0) {
            const pad = Math.max(bbox.width, bbox.height) * 0.04
            vb = {
              x: bbox.x - pad,
              y: bbox.y - pad,
              w: bbox.width + pad * 2,
              h: bbox.height + pad * 2
            }
          }
        } catch (e) {
          // ignore getBBox failure
        }
      }

      const clonedSvg = liveSvg.cloneNode(true)
      const srcElements = [liveSvg, ...Array.from(liveSvg.querySelectorAll('*'))]
      const dstElements = [clonedSvg, ...Array.from(clonedSvg.querySelectorAll('*'))]
      const styleProps = [
        'fill',
        'stroke',
        'stroke-width',
        'stroke-dasharray',
        'stroke-linecap',
        'stroke-linejoin',
        'opacity',
        'fill-opacity',
        'stroke-opacity',
        'font-family',
        'font-size',
        'font-weight',
        'text-anchor',
        'dominant-baseline'
      ]

      srcElements.forEach((srcEl, idx) => {
        const dstEl = dstElements[idx]
        if (!dstEl || srcEl.tagName?.toLowerCase() === 'style' || srcEl.tagName?.toLowerCase() === 'defs') return
        const computed = window.getComputedStyle(srcEl)
        styleProps.forEach((prop) => {
          const val = computed.getPropertyValue(prop)
          if (val && val !== 'normal' && val !== '') {
            const resolvedVal = val === 'currentColor' || val === 'currentcolor' ? '#1e293b' : val
            if (prop === 'stroke' || prop === 'fill') {
              if (!dstEl.getAttribute(prop) || dstEl.getAttribute(prop) === 'currentColor') {
                dstEl.setAttribute(prop, resolvedVal)
              }
            } else if (!dstEl.getAttribute(prop)) {
              dstEl.setAttribute(prop, resolvedVal)
            }
          }
        })
      })

      if (!clonedSvg.getAttribute('xmlns')) {
        clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
      }
      clonedSvg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`)
      clonedSvg.setAttribute('width', String(targetSize))
      clonedSvg.setAttribute('height', String(targetSize))
      clonedSvg.style.width = `${targetSize}px`
      clonedSvg.style.height = `${targetSize}px`
      clonedSvg.style.display = 'block'

      return {
        serializedSvg: new XMLSerializer().serializeToString(clonedSvg),
        svgElement: clonedSvg
      }
    } catch (e) {
      return { serializedSvg: svgRaw, svgElement: null }
    } finally {
      if (tempHost && tempHost.parentNode) {
        tempHost.parentNode.removeChild(tempHost)
      }
    }
  }

  const normalizeSvgForPdf = (svgRaw, targetSize = 760) => {
    if (!svgRaw) return ''
    return prepareSvgForExport(svgRaw, targetSize).serializedSvg || svgRaw
  }

  const renderSvgElementToCanvas = (svgEl, canvasSize = 760) => {
    try {
      const canvas = document.createElement('canvas')
      canvas.width = canvasSize
      canvas.height = canvasSize
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvasSize, canvasSize)
      let drawnElements = 0

      const vb = parseSvgViewBox(svgEl)
      const scale = Math.min(canvasSize / vb.w, canvasSize / vb.h)
      const offsetX = (canvasSize - vb.w * scale) / 2 - vb.x * scale
      const offsetY = (canvasSize - vb.h * scale) / 2 - vb.y * scale

      // Collect simple class styles from <style> tags inside the SVG
      const classStyles = {}
      svgEl.querySelectorAll('style').forEach((styleNode) => {
        const cssText = styleNode.textContent || ''
        const ruleRegex = /\.([a-zA-Z0-9_-]+)\s*\{([^}]*)\}/g
        let match = ruleRegex.exec(cssText)
        while (match) {
          const cls = match[1]
          const body = match[2]
          const parsed = {}
          body.split(';').forEach((decl) => {
            const idx = decl.indexOf(':')
            if (idx > 0) {
              parsed[decl.slice(0, idx).trim().toLowerCase()] = decl.slice(idx + 1).trim()
            }
          })
          classStyles[cls] = { ...(classStyles[cls] || {}), ...parsed }
          match = ruleRegex.exec(cssText)
        }
      })

      const getAttrOrStyle = (el, prop, inherited) => {
        const inlineVal = el.style && el.style.getPropertyValue(prop)
        if (inlineVal) return inlineVal.trim()
        const attrVal = el.getAttribute(prop)
        if (attrVal !== null && attrVal !== '') return attrVal.trim()
        const clsAttr = el.getAttribute('class')
        if (clsAttr) {
          const classes = clsAttr.split(/\s+/)
          for (let i = classes.length - 1; i >= 0; i -= 1) {
            if (classStyles[classes[i]] && classStyles[classes[i]][prop]) {
              return classStyles[classes[i]][prop]
            }
          }
        }
        return inherited
      }

      const applyTransform = (transformStr) => {
        if (!transformStr) return
        const cmdRegex = /(translate|scale|rotate|matrix)\(([^)]+)\)/g
        let m = cmdRegex.exec(transformStr)
        while (m) {
          const fn = m[1]
          const nums = m[2].trim().split(/[\s,]+/).map(Number)
          if (fn === 'translate') {
            ctx.translate(nums[0] || 0, nums[1] || 0)
          } else if (fn === 'scale') {
            ctx.scale(nums[0] ?? 1, nums[1] ?? nums[0] ?? 1)
          } else if (fn === 'rotate') {
            const angle = ((nums[0] || 0) * Math.PI) / 180
            if (nums.length >= 3) {
              ctx.translate(nums[1], nums[2])
              ctx.rotate(angle)
              ctx.translate(-nums[1], -nums[2])
            } else {
              ctx.rotate(angle)
            }
          } else if (fn === 'matrix' && nums.length === 6) {
            ctx.transform(nums[0], nums[1], nums[2], nums[3], nums[4], nums[5])
          }
          m = cmdRegex.exec(transformStr)
        }
      }

      const paintPath = (drawFn, fill, stroke, strokeWidth) => {
        if (fill && fill !== 'none' && fill !== 'transparent') {
          ctx.beginPath()
          drawFn()
          ctx.fillStyle = fill === 'currentColor' ? '#0f172a' : fill
          ctx.fill()
          drawnElements += 1
        }
        if (stroke && stroke !== 'none' && stroke !== 'transparent') {
          ctx.beginPath()
          drawFn()
          ctx.strokeStyle = stroke === 'currentColor' ? '#0f172a' : stroke
          ctx.lineWidth = Math.max(1.2, parseFloat(strokeWidth) || 1.2)
          ctx.stroke()
          drawnElements += 1
        }
      }

      const walk = (node, inherited) => {
        if (node.nodeType !== 1) return
        const tag = node.tagName.toLowerCase()
        if (tag === 'defs' || tag === 'style' || tag === 'title' || tag === 'desc') return

        const state = {
          fill: getAttrOrStyle(node, 'fill', inherited.fill),
          stroke: getAttrOrStyle(node, 'stroke', inherited.stroke),
          strokeWidth: getAttrOrStyle(node, 'stroke-width', inherited.strokeWidth),
          fontFamily: getAttrOrStyle(node, 'font-family', inherited.fontFamily),
          fontSize: getAttrOrStyle(node, 'font-size', inherited.fontSize),
          fontWeight: getAttrOrStyle(node, 'font-weight', inherited.fontWeight),
          textAnchor: getAttrOrStyle(node, 'text-anchor', inherited.textAnchor)
        }

        ctx.save()
        applyTransform(node.getAttribute('transform'))

        if (tag === 'svg' || tag === 'g') {
          Array.from(node.children).forEach((child) => walk(child, state))
        } else if (tag === 'path' && typeof Path2D !== 'undefined') {
          const d = node.getAttribute('d')
          if (d) {
            const p2d = new Path2D(d)
            if (state.fill && state.fill !== 'none' && state.fill !== 'transparent') {
              ctx.fillStyle = state.fill === 'currentColor' ? '#0f172a' : state.fill
              ctx.fill(p2d)
              drawnElements += 1
            }
            if (state.stroke && state.stroke !== 'none' && state.stroke !== 'transparent') {
              ctx.strokeStyle = state.stroke === 'currentColor' ? '#0f172a' : state.stroke
              ctx.lineWidth = Math.max(1.2, parseFloat(state.strokeWidth) || 1.2)
              ctx.stroke(p2d)
              drawnElements += 1
            }
          }
        } else if (tag === 'rect') {
          const x = parseFloat(node.getAttribute('x')) || 0
          const y = parseFloat(node.getAttribute('y')) || 0
          const w = parseFloat(node.getAttribute('width')) || 0
          const h = parseFloat(node.getAttribute('height')) || 0
          paintPath(() => ctx.rect(x, y, w, h), state.fill, state.stroke, state.strokeWidth)
        } else if (tag === 'line') {
          const x1 = parseFloat(node.getAttribute('x1')) || 0
          const y1 = parseFloat(node.getAttribute('y1')) || 0
          const x2 = parseFloat(node.getAttribute('x2')) || 0
          const y2 = parseFloat(node.getAttribute('y2')) || 0
          paintPath(
            () => {
              ctx.moveTo(x1, y1)
              ctx.lineTo(x2, y2)
            },
            'none',
            state.stroke === 'none' ? '#1e293b' : state.stroke,
            state.strokeWidth
          )
        } else if (tag === 'circle') {
          const cx = parseFloat(node.getAttribute('cx')) || 0
          const cy = parseFloat(node.getAttribute('cy')) || 0
          const r = parseFloat(node.getAttribute('r')) || 0
          paintPath(() => ctx.arc(cx, cy, r, 0, Math.PI * 2), state.fill, state.stroke, state.strokeWidth)
        } else if (tag === 'ellipse') {
          const cx = parseFloat(node.getAttribute('cx')) || 0
          const cy = parseFloat(node.getAttribute('cy')) || 0
          const rx = parseFloat(node.getAttribute('rx')) || 0
          const ry = parseFloat(node.getAttribute('ry')) || 0
          paintPath(() => ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2), state.fill, state.stroke, state.strokeWidth)
        } else if (tag === 'polygon' || tag === 'polyline') {
          const pts = (node.getAttribute('points') || '')
            .trim()
            .split(/[\s,]+/)
            .map(Number)
          if (pts.length >= 4) {
            paintPath(
              () => {
                ctx.moveTo(pts[0], pts[1])
                for (let i = 2; i + 1 < pts.length; i += 2) {
                  ctx.lineTo(pts[i], pts[i + 1])
                }
                if (tag === 'polygon') ctx.closePath()
              },
              tag === 'polygon' ? state.fill : 'none',
              state.stroke,
              state.strokeWidth
            )
          }
        } else if (tag === 'text') {
          const baseX = parseFloat(node.getAttribute('x')) || 0
          const baseY = parseFloat(node.getAttribute('y')) || 0
          const fSize = parseFloat(state.fontSize) || 12
          const fWeight = state.fontWeight || 'normal'
          const fFamily = state.fontFamily || 'sans-serif'
          ctx.font = `${fWeight} ${fSize}px ${fFamily}`
          ctx.fillStyle = state.fill && state.fill !== 'none' ? (state.fill === 'currentColor' ? '#1e293b' : state.fill) : '#1e293b'
          ctx.textAlign = state.textAnchor === 'middle' ? 'center' : state.textAnchor === 'end' ? 'right' : 'left'

          const tspans = Array.from(node.querySelectorAll('tspan'))
          if (tspans.length > 0) {
            let curY = baseY
            tspans.forEach((ts) => {
              const tx = ts.getAttribute('x') !== null ? parseFloat(ts.getAttribute('x')) : baseX
              const tyAttr = ts.getAttribute('y')
              const dyAttr = ts.getAttribute('dy')
              if (tyAttr !== null) curY = parseFloat(tyAttr)
              else if (dyAttr !== null) curY += parseFloat(dyAttr) || 0
              const content = (ts.textContent || '').trim()
              if (content) {
                ctx.fillText(content, tx, curY)
                drawnElements += 1
              }
            })
          } else {
            const content = (node.textContent || '').trim()
            if (content) {
              ctx.fillText(content, baseX, baseY)
              drawnElements += 1
            }
          }
        }

        ctx.restore()
      }

      ctx.save()
      ctx.translate(offsetX, offsetY)
      ctx.scale(scale, scale)
      walk(svgEl, {
        fill: '#0f172a',
        stroke: 'none',
        strokeWidth: '1.2',
        fontFamily: 'sans-serif',
        fontSize: '16px',
        fontWeight: '600',
        textAnchor: 'start'
      })
      ctx.restore()

      return drawnElements > 0 ? canvas.toDataURL('image/png') : ''
    } catch (e) {
      return ''
    }
  }

  const svgToPngDataUrl = (svgRaw, fallbackUrl) => new Promise((resolve) => {
    if (!svgRaw && !fallbackUrl) {
      resolve('')
      return
    }

    const size = 900
    const { serializedSvg, svgElement } = svgRaw ? prepareSvgForExport(svgRaw, size) : { serializedSvg: '', svgElement: null }
    const fallbackSvgEl = svgElement || (svgRaw ? parseSvgDocument(svgRaw) : null)

    if (fallbackSvgEl) {
      const directCanvasPng = renderSvgElementToCanvas(fallbackSvgEl, size)
      if (directCanvasPng) {
        resolve(directCanvasPng)
        return
      }
    }

    const candidates = []
    let createdBlobUrl = ''
    if (serializedSvg) {
      try {
        createdBlobUrl = URL.createObjectURL(new Blob([serializedSvg], { type: 'image/svg+xml;charset=utf-8' }))
        candidates.push(createdBlobUrl)
      } catch (e) {
        // ignore blob URL failure
      }
      candidates.push(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(serializedSvg)}`)
    }
    if (fallbackUrl && !candidates.includes(fallbackUrl)) {
      candidates.push(fallbackUrl)
    }

    const cleanup = () => {
      if (createdBlobUrl) {
        URL.revokeObjectURL(createdBlobUrl)
        createdBlobUrl = ''
      }
    }

    const tryCandidate = (idx) => {
      if (idx >= candidates.length) {
        cleanup()
        resolve('')
        return
      }

      const img = new Image()
      img.onload = async () => {
        try {
          if (img.decode) {
            await img.decode().catch(() => {})
          }
          if (img.naturalWidth === 0 && img.naturalHeight === 0) {
            tryCandidate(idx + 1)
            return
          }
          const canvas = document.createElement('canvas')
          canvas.width = size
          canvas.height = size
          const ctx = canvas.getContext('2d')
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(0, 0, size, size)
          ctx.drawImage(img, 0, 0, size, size)
          cleanup()
          resolve(canvas.toDataURL('image/png'))
        } catch (e) {
          tryCandidate(idx + 1)
        }
      }

      img.onerror = () => {
        tryCandidate(idx + 1)
      }

      img.src = candidates[idx]
    }

    tryCandidate(0)
  })

  const decodeSvgInput = (svgRaw, fallbackUrl) => {
    if (svgRaw && typeof svgRaw === 'string' && svgRaw.includes('<svg')) {
      return svgRaw
    }
    if (fallbackUrl && typeof fallbackUrl === 'string') {
      const b64Prefix = 'data:image/svg+xml;base64,'
      const utfPrefix = 'data:image/svg+xml;charset=utf-8,'
      if (fallbackUrl.startsWith(b64Prefix)) {
        try {
          return atob(fallbackUrl.slice(b64Prefix.length))
        } catch (e) {
          // ignore base64 decode error
        }
      } else if (fallbackUrl.startsWith(utfPrefix)) {
        try {
          return decodeURIComponent(fallbackUrl.slice(utfPrefix.length))
        } catch (e) {
          // ignore URI decode error
        }
      }
    }
    return ''
  }

  const drawSvgIntoPdf = (pdf, svgRaw, fallbackUrl, xMm, yMm, boxSizeMm) => {
    const resolvedSvg = decodeSvgInput(svgRaw, fallbackUrl)
    if (!resolvedSvg) return false

    const svgEl = parseSvgDocument(resolvedSvg)
    if (!svgEl) return false

    const vb = parseSvgViewBox(svgEl, 480)
    const scale = Math.min(boxSizeMm / vb.w, boxSizeMm / vb.h)
    const ox = xMm + (boxSizeMm - vb.w * scale) / 2 - vb.x * scale
    const oy = yMm + (boxSizeMm - vb.h * scale) / 2 - vb.y * scale

    pdf.setFillColor(255, 255, 255)
    pdf.rect(xMm, yMm, boxSizeMm, boxSizeMm, 'F')

    let drawnCount = 0

    const parseHexRgb = (colorStr, fallback = [30, 41, 59]) => {
      if (!colorStr || typeof colorStr !== 'string') return fallback
      const hex = colorStr.trim()
      if (/^#[0-9a-f]{6}$/i.test(hex)) {
        return [
          parseInt(hex.slice(1, 3), 16),
          parseInt(hex.slice(3, 5), 16),
          parseInt(hex.slice(5, 7), 16)
        ]
      }
      if (/^#[0-9a-f]{3}$/i.test(hex)) {
        return [
          parseInt(hex[1] + hex[1], 16),
          parseInt(hex[2] + hex[2], 16),
          parseInt(hex[3] + hex[3], 16)
        ]
      }
      return fallback
    }

    const walkPdf = (node) => {
      if (!node || node.nodeType !== 1) return
      const tag = node.tagName.toLowerCase()
      if (tag === 'defs' || tag === 'style' || tag === 'title' || tag === 'desc') return

      if (tag === 'svg' || tag === 'g') {
        Array.from(node.children).forEach((child) => walkPdf(child))
        return
      }

      if (tag === 'line') {
        const x1 = parseFloat(node.getAttribute('x1')) || 0
        const y1 = parseFloat(node.getAttribute('y1')) || 0
        const x2 = parseFloat(node.getAttribute('x2')) || 0
        const y2 = parseFloat(node.getAttribute('y2')) || 0
        const sw = parseFloat(node.getAttribute('stroke-width')) || 1
        const [r, g, b] = parseHexRgb(node.getAttribute('stroke'), [51, 65, 85])
        pdf.setDrawColor(r, g, b)
        pdf.setLineWidth(Math.max(0.35, sw * scale))
        pdf.line(ox + x1 * scale, oy + y1 * scale, ox + x2 * scale, oy + y2 * scale)
        drawnCount += 1
        return
      }

      if (tag === 'rect') {
        const x = parseFloat(node.getAttribute('x')) || 0
        const y = parseFloat(node.getAttribute('y')) || 0
        const w = parseFloat(node.getAttribute('width')) || 0
        const h = parseFloat(node.getAttribute('height')) || 0
        const strokeAttr = node.getAttribute('stroke')
        const sw = parseFloat(node.getAttribute('stroke-width')) || 1
        const [r, g, b] = parseHexRgb(strokeAttr, [51, 65, 85])
        pdf.setDrawColor(r, g, b)
        pdf.setLineWidth(Math.max(0.35, sw * scale))
        pdf.rect(ox + x * scale, oy + y * scale, w * scale, h * scale, 'S')
        drawnCount += 1
        return
      }

      if (tag === 'circle') {
        const cx = parseFloat(node.getAttribute('cx')) || 0
        const cy = parseFloat(node.getAttribute('cy')) || 0
        const rad = parseFloat(node.getAttribute('r')) || 0
        const sw = parseFloat(node.getAttribute('stroke-width')) || 1
        const [r, g, b] = parseHexRgb(node.getAttribute('stroke'), [51, 65, 85])
        pdf.setDrawColor(r, g, b)
        pdf.setLineWidth(Math.max(0.35, sw * scale))
        pdf.circle(ox + cx * scale, oy + cy * scale, rad * scale, 'S')
        drawnCount += 1
        return
      }

      if (tag === 'polygon' || tag === 'polyline') {
        const pts = (node.getAttribute('points') || '').trim().split(/[\s,]+/).map(Number)
        if (pts.length >= 4) {
          const sw = parseFloat(node.getAttribute('stroke-width')) || 1
          const [r, g, b] = parseHexRgb(node.getAttribute('stroke'), [51, 65, 85])
          pdf.setDrawColor(r, g, b)
          pdf.setLineWidth(Math.max(0.35, sw * scale))
          for (let i = 0; i + 3 < pts.length; i += 2) {
            pdf.line(ox + pts[i] * scale, oy + pts[i + 1] * scale, ox + pts[i + 2] * scale, oy + pts[i + 3] * scale)
          }
          if (tag === 'polygon' && pts.length >= 6) {
            pdf.line(
              ox + pts[pts.length - 2] * scale,
              oy + pts[pts.length - 1] * scale,
              ox + pts[0] * scale,
              oy + pts[1] * scale
            )
          }
          drawnCount += 1
        }
        return
      }

      if (tag === 'text') {
        const baseX = parseFloat(node.getAttribute('x')) || 0
        const baseY = parseFloat(node.getAttribute('y')) || 0
        const fSizeSvg = parseFloat(node.getAttribute('font-size')) || 16
        const fSizePt = Math.max(6, fSizeSvg * scale * 2.83465)
        const cls = node.getAttribute('class') || ''
        const isPlanet = cls.includes('pk-planet-')
        const anchor = node.getAttribute('text-anchor') || 'start'
        const align = anchor === 'middle' ? 'center' : anchor === 'end' ? 'right' : 'left'

        pdf.setFont('helvetica', isPlanet ? 'bold' : 'normal')
        pdf.setFontSize(fSizePt)
        if (isPlanet) {
          pdf.setTextColor(76, 29, 149)
        } else {
          pdf.setTextColor(51, 65, 85)
        }

        const tspans = Array.from(node.querySelectorAll('tspan'))
        if (tspans.length > 0) {
          let curY = baseY
          tspans.forEach((ts) => {
            const tx = ts.getAttribute('x') !== null ? parseFloat(ts.getAttribute('x')) : baseX
            const tyAttr = ts.getAttribute('y')
            const dyAttr = ts.getAttribute('dy')
            if (tyAttr !== null) curY = parseFloat(tyAttr)
            else if (dyAttr !== null) curY += parseFloat(dyAttr) || 0
            const content = (ts.textContent || '').trim()
            if (content) {
              pdf.text(content, ox + tx * scale, oy + curY * scale, { align })
              drawnCount += 1
            }
          })
        } else {
          const content = (node.textContent || '').trim()
          if (content) {
            pdf.text(content, ox + baseX * scale, oy + baseY * scale, { align })
            drawnCount += 1
          }
        }
      }
    }

    walkPdf(svgEl)
    return drawnCount > 0
  }

  /**
   * Download Kundli as PDF with all tabs' data, keeping styles & colors intact, and upload to Google Drive
   */
  const handleDownloadPDF = async () => {
    if (!chartData || !lastFormData || !locationData) {
      setPdfStatus({ type: 'error', text: 'Please generate a Kundli first.' })
      return
    }

    setPdfGenerating(true)
    setPdfStatus({ type: 'info', text: 'Preparing complete Kundli PDF...' })

    try {
      const requestPayload = {
        day: lastFormData.day,
        month: lastFormData.month,
        year: lastFormData.year,
        hour: lastFormData.hour,
        min: lastFormData.minute,
        lat: locationData.lat,
        lon: locationData.lon
      }

      let resolvedKundli = kundliDataResult || yogasData
      let resolvedDasha = dashaData
      let resolvedJanmakshar = janmaksharData

      const fetchPromises = []

      if (!resolvedKundli) {
        fetchPromises.push(
          fetch(`${API_BASE_URL}/api/v1/kundli-data`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestPayload)
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((res) => {
              if (res) {
                resolvedKundli = res
                setKundliDataResult(res)
                setYogasData(res)
              }
            })
        )
      } else {
        if (!kundliDataResult) setKundliDataResult(resolvedKundli)
        if (!yogasData) setYogasData(resolvedKundli)
      }

      if (!resolvedDasha) {
        fetchPromises.push(
          fetch(`${API_BASE_URL}/api/v1/dasha-data`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestPayload)
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((res) => {
              if (res) {
                resolvedDasha = res
                setDashaData(res)
              }
            })
        )
      }

      if (!resolvedJanmakshar) {
        fetchPromises.push(
          fetch(`${API_BASE_URL}/api/v1/birth-details`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestPayload)
          })
            .then((r) => (r.ok ? r.json() : null))
            .then((res) => {
              if (res) {
                resolvedJanmakshar = res
                setJanmaksharData(res)
              }
            })
        )
      }

      if (fetchPromises.length > 0) {
        await Promise.all(fetchPromises)
      }

      const chartPngUrl = await svgToPngDataUrl(chartData.svgRaw, chartData.chartUrl)

      setPdfExportData({
        chartPngUrl,
        kundliPayload: resolvedKundli,
        dashaPayload: resolvedDasha,
        janmaksharPayload: resolvedJanmakshar
      })

      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      await new Promise((resolve) => setTimeout(resolve, 160))

      const container = document.getElementById('kundli-full-pdf-container')
      if (!container) {
        throw new Error('Failed to prepare PDF layout.')
      }

      const imgs = Array.from(container.querySelectorAll('img'))
      await Promise.all(
        imgs.map((im) => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()))
      )

      const blocks = Array.from(container.querySelectorAll('[data-pdf-block]'))
      const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4', compress: true })
      const pageWidth = 210
      const pageHeight = 297
      const marginX = 12
      const marginY = 12
      const footerReserved = 12
      const usableWidth = pageWidth - marginX * 2
      const maxY = pageHeight - marginY - footerReserved
      let currentY = marginY

      for (let i = 0; i < blocks.length; i += 1) {
        const block = blocks[i]
        const forceBreakBefore = block.getAttribute('data-pdf-page-break') === 'before'
        const gapAfter = Number(block.getAttribute('data-pdf-gap') || 4.5)
        const canvas = await html2canvas(block, {
          scale: 1.6,
          useCORS: true,
          backgroundColor: '#ffffff'
        })

        const imgHeight = (canvas.height * usableWidth) / canvas.width
        const imgData = canvas.toDataURL('image/jpeg', 0.86)

        if (currentY > marginY && (forceBreakBefore || currentY + imgHeight > maxY)) {
          pdf.addPage()
          currentY = marginY
        }

        if (imgHeight <= maxY - marginY) {
          const blockPlacedY = currentY
          pdf.addImage(imgData, 'JPEG', marginX, blockPlacedY, usableWidth, imgHeight, undefined, 'FAST')
          const chartSlot = block.querySelector('[data-pdf-chart-slot]')
          if (chartSlot) {
            const blockRect = block.getBoundingClientRect()
            const slotRect = chartSlot.getBoundingClientRect()
            if (blockRect.width > 0 && blockRect.height > 0 && slotRect.width > 0 && slotRect.height > 0) {
              const relX = (slotRect.left - blockRect.left) / blockRect.width
              const relY = (slotRect.top - blockRect.top) / blockRect.height
              const relW = slotRect.width / blockRect.width
              const relH = slotRect.height / blockRect.height
              const slotXMm = marginX + relX * usableWidth
              const slotYMm = blockPlacedY + relY * imgHeight
              const slotWMm = relW * usableWidth
              const slotHMm = relH * imgHeight
              const drewVectorChart = drawSvgIntoPdf(
                pdf,
                chartData?.svgRaw,
                chartData?.chartUrl,
                slotXMm,
                slotYMm,
                Math.min(slotWMm, slotHMm)
              )
              if (!drewVectorChart && chartPngUrl) {
                pdf.addImage(chartPngUrl, 'PNG', slotXMm, slotYMm, slotWMm, slotHMm, undefined, 'FAST')
              }
            }
          }
          currentY += imgHeight + gapAfter
        } else {
          // Fallback slice if an individual block exceeds a single page height
          let remainingPx = canvas.height
          let offsetPx = 0
          const pageUsableHeightMm = maxY - marginY
          const pxPerMm = canvas.width / usableWidth

          while (remainingPx > 0) {
            const sliceHeightPx = Math.min(remainingPx, Math.floor(pageUsableHeightMm * pxPerMm))
            const sliceCanvas = document.createElement('canvas')
            sliceCanvas.width = canvas.width
            sliceCanvas.height = sliceHeightPx
            const sliceCtx = sliceCanvas.getContext('2d')
            sliceCtx.fillStyle = '#ffffff'
            sliceCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height)
            sliceCtx.drawImage(canvas, 0, offsetPx, canvas.width, sliceHeightPx, 0, 0, canvas.width, sliceHeightPx)

            const sliceHeightMm = (sliceHeightPx * usableWidth) / canvas.width
            pdf.addImage(sliceCanvas.toDataURL('image/jpeg', 0.86), 'JPEG', marginX, currentY, usableWidth, sliceHeightMm, undefined, 'FAST')

            remainingPx -= sliceHeightPx
            offsetPx += sliceHeightPx
            if (remainingPx > 0) {
              pdf.addPage()
              currentY = marginY
            } else {
              currentY += sliceHeightMm + gapAfter
            }
          }
        }
      }

      const totalPages = pdf.getNumberOfPages()
      const rawOwner = (formData.name || '').trim()
      const asciiOwner = rawOwner && /^[\x20-\x7E]+$/.test(rawOwner) ? rawOwner : ''
      const footerTitle = asciiOwner ? `Kundli Report  |  ${asciiOwner}` : 'Kundli Report'
      for (let p = 1; p <= totalPages; p += 1) {
        pdf.setPage(p)
        pdf.setDrawColor(226, 232, 240)
        pdf.setLineWidth(0.3)
        pdf.line(marginX, pageHeight - 14, pageWidth - marginX, pageHeight - 14)
        pdf.setFont('helvetica', 'normal')
        pdf.setFontSize(8.5)
        pdf.setTextColor(100, 116, 139)
        pdf.text(footerTitle, marginX, pageHeight - 8.5)
        pdf.text(`Page ${p} of ${totalPages}`, pageWidth - marginX, pageHeight - 8.5, { align: 'right' })
      }

      const safeName = (formData.name || 'Report').trim().replace(/[^a-z0-9]+/gi, '_') || 'Report'
      const fileName = `Kundli_${safeName}_${formData.date || 'Chart'}.pdf`

      pdf.save(fileName)

      setPdfStatus({ type: 'info', text: 'PDF downloaded. Uploading to Google Drive...' })

      const pdfBlob = pdf.output('blob')
      const uploadForm = new FormData()
      uploadForm.append('pdfFile', pdfBlob, fileName)
      uploadForm.append('name', formData.name || 'Kundli Report')
      uploadForm.append('birthDate', formData.date || '')
      uploadForm.append(
        'birthTime',
        `${String(lastFormData.hour).padStart(2, '0')}:${String(lastFormData.minute).padStart(2, '0')}`
      )
      uploadForm.append('birthPlace', locationData.name || formData.place || '')
      uploadForm.append('fileName', fileName)
      uploadForm.append('yogaLanguage', yogaLanguage)

      const uploadResponse = await fetch(`${API_BASE_URL}/api/v1/pdfs/upload`, {
        method: 'POST',
        credentials: 'include',
        headers: getAuthHeaders(),
        body: uploadForm
      })

      const uploadResult = await uploadResponse.json().catch(() => ({}))
      if (!uploadResponse.ok || !uploadResult.success) {
        setPdfStatus({
          type: 'warning',
          text: `PDF downloaded locally, but Google Drive upload failed: ${uploadResult.error || 'Unknown error'}`
        })
      } else {
        setSavedPdfs((prev) => [uploadResult.pdf, ...prev.filter((item) => item._id !== uploadResult.pdf._id)])
        setPdfStatus({
          type: 'success',
          text: 'PDF downloaded and uploaded to Google Drive!'
        })
      }
    } catch (err) {
      console.error('Error generating PDF:', err)
      setPdfStatus({ type: 'error', text: err.message || 'Error generating PDF. Please try again.' })
    } finally {
      setPdfExportData(null)
      setPdfGenerating(false)
    }
  }

  const aspectStrengthConfigs = [
    {
      key: 'complete',
      label: '100%',
      planetKey: 'complete_aspected_planets',
      houseKey: 'complete_aspected_houses',
      badgeColor: '#ff1744'
    },
    {
      key: 'third',
      label: '75%',
      planetKey: 'third_aspected_planets',
      houseKey: 'third_aspected_houses',
      badgeColor: '#f50057'
    },
    {
      key: 'second',
      label: '50%',
      planetKey: 'second_aspected_planets',
      houseKey: 'second_aspected_houses',
      badgeColor: '#ff6090'
    },
    {
      key: 'first',
      label: '25%',
      planetKey: 'first_aspected_planets',
      houseKey: 'first_aspected_houses',
      badgeColor: '#ff80ab'
    }
  ]

  const renderAspectContent = (planets = [], houses = []) => {
    if (planets.length === 0 && houses.length === 0) {
      return <span style={{ color: '#ccc' }}>-</span>
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {planets.length > 0 && (
          <span style={{
            backgroundColor: '#e3f2fd',
            color: '#1565c0',
            padding: '6px 8px',
            borderRadius: '14px',
            fontSize: '11px',
            fontWeight: '600',
            display: 'inline-block'
          }}>
            {planets.join(', ')}
          </span>
        )}
        {houses.length > 0 && (
          <span style={{
            backgroundColor: '#ffebee',
            color: '#c62828',
            padding: '6px 8px',
            borderRadius: '14px',
            fontSize: '11px',
            fontWeight: '600',
            display: 'inline-block'
          }}>
            {houses.map((h) => `H${h}`).join(', ')}
          </span>
        )}
      </div>
    )
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f7ff 0%, #ede9fe 100%)',
      padding: isMobile ? '20px 12px' : '28px 24px',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
    }}>
      <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '24px',
          padding: isMobile ? '12px 14px' : '14px 22px',
          backgroundColor: 'rgba(255, 255, 255, 0.88)',
          borderRadius: '16px',
          border: '1px solid rgba(102, 126, 234, 0.14)',
          boxShadow: '0 6px 20px rgba(102, 126, 234, 0.08)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '18px',
              color: '#fff',
              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
            }}>
              ✨
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ color: '#4c51bf', fontWeight: '700', fontSize: isMobile ? '17px' : '20px', lineHeight: 1.2 }}>
                Kundli Generator
              </div>
              <div style={{ color: '#64748b', fontSize: '12px', marginTop: '2px' }}>
                Vedic Birth Chart, Dasha &amp; Yogas
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleToggleSavedPdfs}
              style={{
                padding: '9px 16px',
                backgroundColor: showSavedPdfs ? '#ede9fe' : '#ffffff',
                color: showSavedPdfs ? '#5b21b6' : '#4c51bf',
                border: showSavedPdfs ? '1px solid #7c3aed' : '1px solid rgba(102, 126, 234, 0.35)',
                borderRadius: '10px',
                fontWeight: '600',
                fontSize: '13px',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(102, 126, 234, 0.1)',
                transition: 'all 0.2s ease'
              }}
            >
              {showSavedPdfs ? '← Back to Kundli' : '📂 Saved PDFs'}
            </button>

            {chartData && (
              <button
                type="button"
                onClick={handleDownloadPDF}
                disabled={pdfGenerating}
                style={{
                  padding: '9px 16px',
                  background: pdfGenerating
                    ? '#a5b4fc'
                    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: '600',
                  fontSize: '13px',
                  cursor: pdfGenerating ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.28)',
                  transition: 'all 0.2s ease',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                {pdfGenerating ? '⏳ Generating PDF...' : '📥 Download PDF'}
              </button>
            )}

            <button
              type="button"
              onClick={async () => {
                await logoutUser()
                navigate('/', { replace: true })
              }}
              style={{
                padding: '9px 18px',
                backgroundColor: '#ffffff',
                color: '#4c51bf',
                border: '1px solid rgba(102, 126, 234, 0.35)',
                borderRadius: '10px',
                fontWeight: '600',
                fontSize: '13px',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(102, 126, 234, 0.1)',
                transition: 'all 0.2s ease'
              }}
            >
              Logout
            </button>
          </div>
        </div>

        {pdfStatus && (
          <div style={{
            marginBottom: '18px',
            padding: '12px 16px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            fontSize: '13px',
            fontWeight: '600',
            backgroundColor:
              pdfStatus.type === 'success'
                ? '#f0fdf4'
                : pdfStatus.type === 'warning'
                ? '#fffbeb'
                : pdfStatus.type === 'error'
                ? '#fef2f2'
                : '#eef2ff',
            color:
              pdfStatus.type === 'success'
                ? '#166534'
                : pdfStatus.type === 'warning'
                ? '#92400e'
                : pdfStatus.type === 'error'
                ? '#b91c1c'
                : '#3730a3',
            border:
              pdfStatus.type === 'success'
                ? '1px solid #bbf7d0'
                : pdfStatus.type === 'warning'
                ? '1px solid #fde68a'
                : pdfStatus.type === 'error'
                ? '1px solid #fecaca'
                : '1px solid #c7d2fe'
          }}>
            <span>{pdfStatus.text}</span>
            <button
              type="button"
              onClick={() => setPdfStatus(null)}
              style={{
                border: 'none',
                background: 'transparent',
                color: 'inherit',
                cursor: 'pointer',
                fontSize: '15px',
                fontWeight: '700'
              }}
              aria-label="Dismiss status"
            >
              ✕
            </button>
          </div>
        )}
        {/* Header */}
        {/* <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ 
            color: '#667eea',
            fontSize: '48px',
            margin: '0 0 10px 0',
            fontWeight: '700'
          }}>
            ✨ Kundli Generator
          </h1>
          <p style={{ 
            color: '#666',
            fontSize: '16px',
            margin: 0
          }}>
            Discover your astrological profile with precision
          </p>
        </div> */}

        {/* Main Container - Saved PDFs or Side by Side Generator Layout */}
        {showSavedPdfs ? (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '20px',
            padding: isMobile ? '22px 16px' : '32px 36px',
            boxShadow: '0 12px 35px rgba(102, 126, 234, 0.12)',
            border: '1px solid rgba(102, 126, 234, 0.14)',
            textAlign: 'left'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '22px',
              paddingBottom: '14px',
              borderBottom: '2px solid #f1f5f9'
            }}>
              <div>
                <h2 style={{ margin: '0 0 4px 0', color: '#4c51bf', fontSize: isMobile ? '20px' : '24px' }}>
                  📂 Saved Kundli PDFs
                </h2>
                <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                  Download any Kundli report saved to your Google Drive.
                </p>
              </div>
              <button
                type="button"
                onClick={fetchSavedPdfs}
                disabled={savedPdfsLoading}
                style={{
                  padding: '8px 14px',
                  backgroundColor: '#f5f3ff',
                  color: '#5b21b6',
                  border: '1px solid #ddd6fe',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: savedPdfsLoading ? 'not-allowed' : 'pointer'
                }}
              >
                {savedPdfsLoading ? '⏳ Refreshing...' : '🔄 Refresh'}
              </button>
            </div>

            {savedPdfsError && (
              <div style={{
                padding: '12px 14px',
                borderRadius: '10px',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                fontSize: '13px',
                fontWeight: '600',
                marginBottom: '16px'
              }}>
                {savedPdfsError}
              </div>
            )}

            {savedPdfsLoading ? (
              <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
                ⏳ Loading saved PDFs...
              </div>
            ) : savedPdfs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '50px 20px' }}>
                <div style={{ fontSize: '36px', marginBottom: '10px' }}>📄</div>
                <p style={{ margin: '0 0 6px 0', color: '#4c51bf', fontWeight: '600', fontSize: '16px' }}>
                  No saved PDFs yet
                </p>
                <p style={{ margin: 0, color: '#64748b', fontSize: '13px' }}>
                  Generate a Kundli and click Download PDF to save it to Google Drive.
                </p>
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(290px, 1fr))',
                gap: '14px'
              }}>
                {savedPdfs.map((pdfItem, idx) => {
                  const palette = YOGA_CARD_PALETTES[idx % YOGA_CARD_PALETTES.length]
                  const sizeLabel = pdfItem.fileSize
                    ? pdfItem.fileSize >= 1024 * 1024
                      ? `${(pdfItem.fileSize / (1024 * 1024)).toFixed(2)} MB`
                      : `${Math.max(1, Math.round(pdfItem.fileSize / 1024))} KB`
                    : ''
                  const savedDate = pdfItem.createdAt
                    ? new Date(pdfItem.createdAt).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })
                    : ''
                  const isDownloading = downloadingPdfId === pdfItem._id

                  return (
                    <div
                      key={pdfItem._id || idx}
                      style={{
                        border: `1px solid ${palette.border}`,
                        borderLeft: `4px solid ${palette.accent}`,
                        borderRadius: '14px',
                        padding: '16px',
                        backgroundColor: palette.bg,
                        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '12px'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
                        <div style={{ minWidth: 0 }}>
                          <h3 style={{
                            margin: '0 0 6px 0',
                            color: palette.text,
                            fontSize: '16px',
                            fontWeight: '700',
                            wordBreak: 'break-word'
                          }}>
                            {pdfItem.name || 'Kundli Report'}
                          </h3>
                          <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.55 }}>
                            {(pdfItem.birthDate || pdfItem.birthTime) && (
                              <div>
                                📅 {pdfItem.birthDate || 'N/A'}
                                {pdfItem.birthTime ? ` • 🕒 ${pdfItem.birthTime}` : ''}
                              </div>
                            )}
                            {pdfItem.birthPlace && (
                              <div style={{ wordBreak: 'break-word' }}>📍 {pdfItem.birthPlace}</div>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDownloadSavedPdf(pdfItem)}
                          disabled={isDownloading}
                          title="Download PDF"
                          aria-label={`Download ${pdfItem.name || 'PDF'}`}
                          style={{
                            flexShrink: 0,
                            width: '38px',
                            height: '38px',
                            borderRadius: '10px',
                            border: `1px solid ${palette.border}`,
                            backgroundColor: palette.btnBg,
                            color: palette.accent,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: isDownloading ? 'not-allowed' : 'pointer',
                            transition: 'transform 0.15s ease'
                          }}
                          onMouseOver={(e) => !isDownloading && (e.currentTarget.style.transform = 'scale(1.06)')}
                          onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                        >
                          {isDownloading ? (
                            <span style={{ fontSize: '14px' }}>⏳</span>
                          ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="7 10 12 15 17 10" />
                              <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                          )}
                        </button>
                      </div>

                      <div style={{
                        paddingTop: '10px',
                        borderTop: `1px solid ${palette.border}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        fontSize: '11px',
                        color: '#64748b',
                        flexWrap: 'wrap'
                      }}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '210px' }}>
                          📄 {pdfItem.fileName}
                        </span>
                        <span>
                          {[sizeLabel, savedDate].filter(Boolean).join(' • ')}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ) : (
        <>
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
          gap: isMobile ? '20px' : '30px',
          alignItems: 'start'
        }}>
          {/* Form Card */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '20px',
            padding: isMobile ? '22px 16px' : '40px',
            boxShadow: '0 12px 35px rgba(102, 126, 234, 0.12)',
            border: '1px solid rgba(102, 126, 234, 0.14)',
            height: 'fit-content',
            position: isMobile ? 'static' : 'sticky',
            top: isMobile ? 'auto' : '20px',
            textAlign: 'left'
          }}>
            <h2 style={{
              fontSize: isMobile ? '22px' : '28px',
              marginTop: 0,
              marginBottom: '6px',
              fontWeight: '700',
              color: '#4c51bf'
            }}>
              Birth Information
            </h2>
            <p style={{ color: '#64748b', fontSize: '13px', marginTop: 0, marginBottom: '26px' }}>
              Enter exact birth details to generate your chart and yogas
            </p>

            <form onSubmit={handleSubmit}>
              {/* Name Input */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: '#333',
                  fontWeight: '600',
                  fontSize: '14px'
                }}>
                  👤 Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: '2px solid #e0e0e0',
                    borderRadius: '10px',
                    fontSize: '15px',
                    boxSizing: 'border-box',
                    transition: 'all 0.3s ease',
                    ':focus': { borderColor: '#667eea' }
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#667eea'}
                  onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                />
              </div>

              {/* Date Input */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: '#333',
                  fontWeight: '600',
                  fontSize: '14px'
                }}>
                  📅 Date of Birth
                </label>
                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: '2px solid #e0e0e0',
                    borderRadius: '10px',
                    fontSize: '15px',
                    boxSizing: 'border-box',
                    transition: 'all 0.3s ease'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#667eea'}
                  onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                />
              </div>

              {/* Time Inputs */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: '#333',
                  fontWeight: '600',
                  fontSize: '14px'
                }}>
                  🕐 Time of Birth
                </label>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: isSmallMobile ? '1fr' : '1fr 1fr',
                  gap: '15px'
                }}>
                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '6px',
                      color: '#666',
                      fontSize: '13px',
                      fontWeight: '500'
                    }}>
                      Hour (0-23)
                    </label>
                    <input
                      type="number"
                      id="hour"
                      name="hour"
                      min="0"
                      max="23"
                      value={formData.hour}
                      onChange={handleChange}
                      placeholder="00"
                      required
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        border: '2px solid #e0e0e0',
                        borderRadius: '10px',
                        fontSize: '15px',
                        boxSizing: 'border-box',
                        transition: 'all 0.3s ease'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#667eea'}
                      onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                    />
                  </div>
                  <div>
                    <label style={{
                      display: 'block',
                      marginBottom: '6px',
                      color: '#666',
                      fontSize: '13px',
                      fontWeight: '500'
                    }}>
                      Minute (0-59)
                    </label>
                    <input
                      type="number"
                      id="minute"
                      name="minute"
                      min="0"
                      max="59"
                      value={formData.minute}
                      onChange={handleChange}
                      placeholder="00"
                      required
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        border: '2px solid #e0e0e0',
                        borderRadius: '10px',
                        fontSize: '15px',
                        boxSizing: 'border-box',
                        transition: 'all 0.3s ease'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#667eea'}
                      onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                    />
                  </div>
                </div>
              </div>

              {/* Place Input */}
              <div style={{ marginBottom: '24px', position: 'relative' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: '#333',
                  fontWeight: '600',
                  fontSize: '14px'
                }}>
                  📍 Place of Birth
                </label>
                <input
                  type="text"
                  id="place"
                  name="place"
                  value={formData.place}
                  onChange={handleChange}
                  placeholder="Enter city/town name"
                  required
                  autoComplete="off"
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: '2px solid #e0e0e0',
                    borderRadius: '10px',
                    fontSize: '15px',
                    boxSizing: 'border-box',
                    transition: 'all 0.3s ease'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#667eea'}
                  onBlur={(e) => {
                    e.target.style.borderColor = '#e0e0e0'
                    setTimeout(() => setShowSuggestions(false), 150)
                  }}
                  onClick={() => {
                    if (locationSuggestions.length > 0) {
                      setShowSuggestions(true)
                    }
                  }}
                />
                {suggestionsLoading && (
                  <div style={{
                    marginTop: '8px',
                    color: '#667eea',
                    fontSize: '13px'
                  }}>
                    Searching places...
                  </div>
                )}
                {showSuggestions && locationSuggestions.length > 0 && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    marginTop: '8px',
                    backgroundColor: '#fff',
                    border: '1px solid #e6e9f5',
                    borderRadius: '12px',
                    boxShadow: '0 12px 28px rgba(31, 45, 61, 0.12)',
                    maxHeight: '240px',
                    overflowY: 'auto',
                    zIndex: 10
                  }}>
                    {locationSuggestions.map((suggestion, index) => (
                      <button
                        key={`${suggestion.name}-${index}`}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSuggestionSelect(suggestion)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '12px 14px',
                          border: 'none',
                          borderBottom: index === locationSuggestions.length - 1 ? 'none' : '1px solid #f1f3f9',
                          backgroundColor: '#fff',
                          cursor: 'pointer',
                          color: '#333',
                          fontSize: '14px',
                          lineHeight: '1.4'
                        }}
                      >
                        {suggestion.name}
                      </button>
                    ))}
                  </div>
                )}
                <div style={{
                  marginTop: '8px',
                  color: selectedLocationSuggestion ? '#2e7d32' : '#666',
                  fontSize: '12px'
                }}>
                  {selectedLocationSuggestion
                    ? 'Selected recommended place for accurate coordinates.'
                    : 'Start typing and choose one of the recommended places.'}
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div style={{
                  marginBottom: '24px',
                  padding: '16px 20px',
                  backgroundColor: '#ffebee',
                  border: '2px solid #f44336',
                  borderRadius: '10px',
                  color: '#c62828',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}>
                  <span style={{ fontSize: '20px' }}>⚠️</span>
                  <span>{error}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: loading
                    ? 'linear-gradient(135deg, #ccc 0%, #aaa 100%)'
                    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontSize: '16px',
                  fontWeight: '600',
                  transition: 'all 0.3s ease',
                  boxShadow: loading ? 'none' : '0 10px 25px rgba(102, 126, 234, 0.4)',
                  transform: loading ? 'scale(1)' : 'scale(1)',
                  opacity: loading ? 0.8 : 1
                }}
                onMouseOver={(e) => !loading && (e.target.style.transform = 'scale(1.02)')}
                onMouseOut={(e) => !loading && (e.target.style.transform = 'scale(1)')}
              >
                {loading ? '⏳ Generating Kundli...' : '✨ Generate Kundli'}
              </button>
            </form>
          </div>

          {/* Results Section */}
          <div>
            {!chartData ? (
              <div style={{
                backgroundColor: 'white',
                borderRadius: '20px',
                padding: isMobile ? '36px 18px' : '60px 40px',
                boxShadow: '0 12px 35px rgba(102, 126, 234, 0.12)',
            border: '1px solid rgba(102, 126, 234, 0.14)',
                textAlign: 'center'
              }}>

                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '26px',
                  marginBottom: '16px',
                  boxShadow: '0 8px 20px rgba(102, 126, 234, 0.28)'
                }}>
                  📊
                </div>
                <p style={{ color: '#4c51bf', fontSize: '18px', fontWeight: '600', margin: '0 0 8px 0' }}>
                  Fill the form and generate your Kundli to see results here
                </p>
                <p style={{ color: '#64748b', fontSize: '13px', margin: 0 }}>
                  View your Birth Chart, Planetary Conditions, Aspects, Dasha, Yogas, and Janmakshar Details.
                </p>
              </div>
            ) : (
              <div style={{
                backgroundColor: 'white',
                borderRadius: '20px',
                padding: isMobile ? '22px 16px' : '40px',
                boxShadow: '0 12px 35px rgba(102, 126, 234, 0.12)',
            border: '1px solid rgba(102, 126, 234, 0.14)',
                overflow: 'hidden'
              }}>
                {/* Modern Tab Navigation */}
                <div style={{
                  display: 'flex',
                  gap: '10px',
                  marginBottom: '30px',
                  borderBottom: '2px solid #f0f0f0',
                  flexWrap: 'wrap',
                  alignItems: isMobile ? 'flex-start' : 'center',
                  justifyContent: 'space-between',
                  flexDirection: isMobile ? 'column' : 'row'
                }}>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                    gap: isSmallMobile ? '4px' : '8px',
                    width: '100%'
                  }}>
                    {[
                      { key: 'chart', label: '📊 Chart', color: '#2196F3' },
                      { key: 'exaltation', label: '⭐ Planets', color: '#4CAF50', loading: exaltationLoading },
                      { key: 'aspects', label: '🔗 Aspects', color: '#e91e63', loading: aspectsLoading },
                      { key: 'dasha', label: '⏰ Dasha', color: '#ff9800', loading: dashaLoading },
                      { key: 'yogas', label: '✨ Yogas', color: '#673AB7', loading: yogasLoading },
                      { key: 'janmakshar', label: 'Details', color: '#9c27b0', loading: janmaksharLoading }
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        onClick={() => {
                          if (tab.key === 'exaltation') handleExaltationTab()
                          else if (tab.key === 'aspects') handleAspectsTab()
                          else if (tab.key === 'dasha') handleDashaTab()
                          else if (tab.key === 'yogas') handleYogasTab()
                          else if (tab.key === 'janmakshar') handleJanmaksharTab()
                          else setActiveTab('chart')
                        }}
                        disabled={tab.loading}
                        style={{
                          padding: isSmallMobile ? '8px 4px' : '9px 8px',
                          border: 'none',
                          backgroundColor: activeTab === tab.key ? `${tab.color}14` : 'transparent',
                          borderRadius: '10px 10px 0 0',
                          cursor: tab.loading ? 'not-allowed' : 'pointer',
                          fontSize: isSmallMobile ? '11px' : '12px',
                          fontWeight: activeTab === tab.key ? '700' : '500',
                          color: activeTab === tab.key ? tab.color : '#999',
                          borderBottom: activeTab === tab.key ? `3px solid ${tab.color}` : '3px solid transparent',
                          transition: 'all 0.3s ease',
                          opacity: tab.loading ? 0.6 : 1,
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                        onMouseOver={(e) => !tab.loading && (e.currentTarget.style.color = tab.color)}
                        onMouseOut={(e) => activeTab !== tab.key && (e.currentTarget.style.color = '#999')}
                      >
                        {tab.loading ? '⏳' : tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Download PDF Button */}
                  {/* {chartData && (
                    <button
                      onClick={handleDownloadPDF}
                      style={{
                        padding: '12px 24px',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '14px',
                        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                        transition: 'all 0.3s ease',
                        whiteSpace: 'nowrap'
                      }}
                      onMouseOver={(e) => {
                        e.target.style.transform = 'translateY(-2px)'
                        e.target.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)'
                      }}
                      onMouseOut={(e) => {
                        e.target.style.transform = 'translateY(0)'
                        e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)'
                      }}
                    >
                      📥 Download PDF
                    </button>
                  )} */}
                </div>

                {/* Chart Tab */}
                <div id="kundli-download-content" style={{ minHeight: '400px' }}>
                  {activeTab === 'chart' && (
                    <div style={{ textAlign: 'center' }}>
                      <h3 style={{ color: '#333', marginBottom: '20px' }}>📊 Your Birth Chart</h3>
                      <div style={{
                        display: 'inline-block',
                        border: '2px solid #e0e0e0',
                        borderRadius: '15px',
                        padding: isMobile ? '10px' : '15px',
                        backgroundColor: '#fafafa',
                        marginBottom: '20px',
                        maxWidth: '100%',
                        overflowX: 'auto'
                      }}>
                        <div dangerouslySetInnerHTML={{ __html: chartData.svgRaw }} />
                      </div>
                      <div style={{ marginBottom: '12px' }}>
                        <button
                          type="button"
                          onClick={handleChartDownload}
                          style={{
                            display: 'inline-block',
                            padding: '10px 24px',
                            background: 'linear-gradient(135deg, #2196F3 0%, #1976d2 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '10px',
                            cursor: 'pointer',
                            fontWeight: '600',
                            boxShadow: '0 5px 15px rgba(33, 150, 243, 0.4)',
                            transition: 'all 0.3s ease',
                            fontSize: '13px'
                          }}
                          onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
                          onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
                        >
                          Download Chart
                        </button>
                      </div>
                      <div style={{ display: 'none' }}>
                        <a href={chartData.chartUrl} download="kundli.png" style={{
                          display: 'inline-block',
                          padding: '10px 24px',
                          background: 'linear-gradient(135deg, #2196F3 0%, #1976d2 100%)',
                          color: 'white',
                          textDecoration: 'none',
                          borderRadius: '10px',
                          cursor: 'pointer',
                          fontWeight: '600',
                          boxShadow: '0 5px 15px rgba(33, 150, 243, 0.4)',
                          transition: 'all 0.3s ease',
                          fontSize: '13px'
                        }}
                          onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
                          onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
                        >
                          ⬇️ Download
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Exaltation & Debilitation Tab */}
                  {activeTab === 'exaltation' && exaltationLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                      <p style={{ fontSize: '16px', color: '#999' }}>⏳ Loading...</p>
                    </div>
                  ) : activeTab === 'exaltation' && kundliDataResult?.data?.exaltation_debilitation ? (
                    <div>
                      <h3 style={{ color: '#333', marginBottom: '20px' }}>⭐ Planetary Positions</h3>

                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
                        gap: '15px'
                      }}>
                        {/* Exalted Planets */}
                        <div style={{
                          border: '2px solid #4CAF50',
                          borderRadius: '12px',
                          padding: '18px',
                          backgroundColor: '#f1f8f4'
                        }}>
                          <h4 style={{ color: '#2e7d32', marginTop: 0, fontSize: '16px', marginBottom: '12px' }}>✨ Exalted</h4>
                          {kundliDataResult.data.exaltation_debilitation.filter(p => p && p.is_exalted === true).length > 0 ? (
                            <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
                              {kundliDataResult.data.exaltation_debilitation.filter(p => p && p.is_exalted === true).map((planet, index) => (
                                <li key={index} style={{
                                  padding: '8px 10px',
                                  marginBottom: '6px',
                                  borderRadius: '6px',
                                  backgroundColor: 'rgba(76, 175, 80, 0.1)',
                                  color: '#1b5e20',
                                  fontWeight: '500',
                                  fontSize: '13px'
                                }}>
                                  🪐 {planet.planet_name} ({planet.sign})
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p style={{ color: '#999', fontStyle: 'italic', margin: 0, fontSize: '12px' }}>None</p>
                          )}
                        </div>

                        {/* Debilitated Planets */}
                        <div style={{
                          border: '2px solid #f44336',
                          borderRadius: '12px',
                          padding: '18px',
                          backgroundColor: '#fef5f5'
                        }}>
                          <h4 style={{ color: '#c62828', marginTop: 0, fontSize: '16px', marginBottom: '12px' }}>⚠️ Debilitated</h4>
                          {kundliDataResult.data.exaltation_debilitation.filter(p => p && p.is_debilitated === true).length > 0 ? (
                            <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
                              {kundliDataResult.data.exaltation_debilitation.filter(p => p && p.is_debilitated === true).map((planet, index) => (
                                <li key={index} style={{
                                  padding: '8px 10px',
                                  marginBottom: '6px',
                                  borderRadius: '6px',
                                  backgroundColor: 'rgba(244, 67, 54, 0.1)',
                                  color: '#b71c1c',
                                  fontWeight: '500',
                                  fontSize: '13px'
                                }}>
                                  🪐 {planet.planet_name} ({planet.sign})
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p style={{ color: '#999', fontStyle: 'italic', margin: 0, fontSize: '12px' }}>None</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : activeTab === 'exaltation' ? (
                    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                      <p style={{ fontSize: '16px', color: '#999' }}>No data available</p>
                    </div>
                  ) : null}

                  {/* Aspects Tab */}
                  {activeTab === 'aspects' && aspectsLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                      <p style={{ fontSize: '16px', color: '#999' }}>⏳ Loading...</p>
                    </div>
                  ) : activeTab === 'aspects' && kundliDataResult && kundliDataResult.data.aspects ? (
                    <div>
                      <h3 style={{ color: '#333', marginTop: 0, marginBottom: '12px', fontSize: '18px' }}>🔗 Planetary Aspects</h3>

                      {isMobile && (
                        <div style={{ display: 'grid', gap: '8px', marginBottom: '6px' }}>
                          {kundliDataResult.data.aspects.map((aspect, idx) => (
                            <div
                              key={`mobile-aspect-${idx}`}
                              style={{
                                border: '1px solid #c7d2fe',
                                borderLeft: '4px solid #667eea',
                                borderRadius: '12px',
                                overflow: 'hidden',
                                backgroundColor: '#fff',
                                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.1)'
                              }}
                            >
                              <div style={{
                                fontWeight: '700',
                                color: '#3730a3',
                                fontSize: '14px',
                                padding: '8px 12px',
                                backgroundColor: '#eef2ff',
                                borderBottom: '1px solid #c7d2fe',
                                textAlign: 'left',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                              }}>
                                <span style={{
                                  width: '8px',
                                  height: '8px',
                                  borderRadius: '50%',
                                  backgroundColor: '#667eea',
                                  display: 'inline-block'
                                }} />
                                {aspect.planet_name}
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', padding: '8px 10px' }}>
                                {aspectStrengthConfigs.map((strength) => (
                                  <div
                                    key={strength.key}
                                    style={{
                                      border: '1px solid #edf0f7',
                                      borderRadius: '8px',
                                      padding: '6px 8px',
                                      backgroundColor: '#fafbff'
                                    }}
                                  >
                                    <div style={{ marginBottom: '4px', textAlign: 'left' }}>
                                      <span style={{
                                        backgroundColor: strength.badgeColor,
                                        color: 'white',
                                        padding: '2px 7px',
                                        borderRadius: '10px',
                                        fontSize: '10px',
                                        fontWeight: '700'
                                      }}>
                                        {strength.label}
                                      </span>
                                    </div>
                                    {renderAspectContent(aspect[strength.planetKey], aspect[strength.houseKey])}
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div style={{
                        display: isMobile ? 'none' : 'block',
                        overflowX: 'auto',
                        borderRadius: '10px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                      }}>
                        <table style={{
                          width: '100%',
                          borderCollapse: 'collapse',
                          fontSize: '12px'
                        }}>
                          <thead>
                            <tr style={{
                              backgroundColor: '#667eea',
                              color: 'white'
                            }}>
                              <th style={{
                                padding: '9px 8px',
                                textAlign: 'left',
                                fontWeight: '600',
                                borderBottom: '2px solid #5568d3'
                              }}>Planet</th>
                              <th style={{
                                padding: '9px 6px',
                                textAlign: 'center',
                                fontWeight: '600',
                                borderBottom: '2px solid #5568d3'
                              }}>
                                <span style={{ backgroundColor: '#ff1744', padding: '2px 8px', borderRadius: '10px', fontSize: '10px' }}>
                                  100%
                                </span>
                              </th>
                              <th style={{
                                padding: '9px 6px',
                                textAlign: 'center',
                                fontWeight: '600',
                                borderBottom: '2px solid #5568d3'
                              }}>
                                <span style={{ backgroundColor: '#f50057', padding: '2px 8px', borderRadius: '10px', fontSize: '10px' }}>
                                  75%
                                </span>
                              </th>
                              <th style={{
                                padding: '9px 6px',
                                textAlign: 'center',
                                fontWeight: '600',
                                borderBottom: '2px solid #5568d3'
                              }}>
                                <span style={{ backgroundColor: '#ff6090', padding: '2px 8px', borderRadius: '10px', fontSize: '10px' }}>
                                  50%
                                </span>
                              </th>
                              <th style={{
                                padding: '9px 6px',
                                textAlign: 'center',
                                fontWeight: '600',
                                borderBottom: '2px solid #5568d3'
                              }}>
                                <span style={{ backgroundColor: '#ff80ab', padding: '2px 8px', borderRadius: '10px', fontSize: '10px' }}>
                                  25%
                                </span>
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {kundliDataResult.data.aspects.map((aspect, idx) => (
                              <tr key={idx} style={{
                                backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f8faff',
                                borderBottom: '1px solid #cbd5e1'
                              }}>
                                <td style={{
                                  padding: '8px 10px',
                                  fontWeight: '700',
                                  backgroundColor: idx % 2 === 0 ? '#eef2ff' : '#e0e7ff',
                                  borderRight: '2px solid #c7d2fe',
                                  color: '#3730a3',
                                  textAlign: 'left',
                                  whiteSpace: 'nowrap'
                                }}>
                                  <span style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px'
                                  }}>
                                    <span style={{
                                      width: '7px',
                                      height: '7px',
                                      borderRadius: '50%',
                                      backgroundColor: '#667eea',
                                      display: 'inline-block'
                                    }} />
                                    {aspect.planet_name}
                                  </span>
                                </td>
                                {/* 100% Full Strength */}
                                <td style={{
                                  padding: '6px 5px',
                                  textAlign: 'center',
                                  fontSize: '11px',
                                  color: '#555'
                                }}>
                                  {aspect.complete_aspected_planets.length > 0 || aspect.complete_aspected_houses.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', alignItems: 'center' }}>
                                      {aspect.complete_aspected_planets.length > 0 && (
                                        <span style={{
                                          backgroundColor: '#e3f2fd',
                                          color: '#1565c0',
                                          padding: '2px 6px',
                                          borderRadius: '8px',
                                          fontSize: '10px',
                                          fontWeight: '600',
                                          display: 'inline-block'
                                        }}>
                                          {aspect.complete_aspected_planets.join(', ')}
                                        </span>
                                      )}
                                      {aspect.complete_aspected_houses.length > 0 && (
                                        <span style={{
                                          backgroundColor: '#ffebee',
                                          color: '#c62828',
                                          padding: '2px 6px',
                                          borderRadius: '8px',
                                          fontSize: '10px',
                                          fontWeight: '600',
                                          display: 'inline-block'
                                        }}>
                                          {aspect.complete_aspected_houses.map(h => `H${h}`).join(', ')}
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <span style={{ color: '#ccc' }}>—</span>
                                  )}
                                </td>
                                {/* 75% Third Strength */}
                                <td style={{
                                  padding: '6px 5px',
                                  textAlign: 'center',
                                  fontSize: '11px',
                                  color: '#555'
                                }}>
                                  {aspect.third_aspected_planets.length > 0 || aspect.third_aspected_houses.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', alignItems: 'center' }}>
                                      {aspect.third_aspected_planets.length > 0 && (
                                        <span style={{
                                          backgroundColor: '#e3f2fd',
                                          color: '#1565c0',
                                          padding: '2px 6px',
                                          borderRadius: '8px',
                                          fontSize: '10px',
                                          fontWeight: '600',
                                          display: 'inline-block'
                                        }}>
                                          {aspect.third_aspected_planets.join(', ')}
                                        </span>
                                      )}
                                      {aspect.third_aspected_houses.length > 0 && (
                                        <span style={{
                                          backgroundColor: '#ffebee',
                                          color: '#c62828',
                                          padding: '2px 6px',
                                          borderRadius: '8px',
                                          fontSize: '10px',
                                          fontWeight: '600',
                                          display: 'inline-block'
                                        }}>
                                          {aspect.third_aspected_houses.map(h => `H${h}`).join(', ')}
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <span style={{ color: '#ccc' }}>—</span>
                                  )}
                                </td>
                                {/* 50% Second Strength */}
                                <td style={{
                                  padding: '6px 5px',
                                  textAlign: 'center',
                                  fontSize: '11px',
                                  color: '#555'
                                }}>
                                  {aspect.second_aspected_planets.length > 0 || aspect.second_aspected_houses.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', alignItems: 'center' }}>
                                      {aspect.second_aspected_planets.length > 0 && (
                                        <span style={{
                                          backgroundColor: '#e3f2fd',
                                          color: '#1565c0',
                                          padding: '2px 6px',
                                          borderRadius: '8px',
                                          fontSize: '10px',
                                          fontWeight: '600',
                                          display: 'inline-block'
                                        }}>
                                          {aspect.second_aspected_planets.join(', ')}
                                        </span>
                                      )}
                                      {aspect.second_aspected_houses.length > 0 && (
                                        <span style={{
                                          backgroundColor: '#ffebee',
                                          color: '#c62828',
                                          padding: '2px 6px',
                                          borderRadius: '8px',
                                          fontSize: '10px',
                                          fontWeight: '600',
                                          display: 'inline-block'
                                        }}>
                                          {aspect.second_aspected_houses.map(h => `H${h}`).join(', ')}
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <span style={{ color: '#ccc' }}>—</span>
                                  )}
                                </td>
                                {/* 25% First Strength */}
                                <td style={{
                                  padding: '6px 5px',
                                  textAlign: 'center',
                                  fontSize: '11px',
                                  color: '#555'
                                }}>
                                  {aspect.first_aspected_planets.length > 0 || aspect.first_aspected_houses.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', alignItems: 'center' }}>
                                      {aspect.first_aspected_planets.length > 0 && (
                                        <span style={{
                                          backgroundColor: '#e3f2fd',
                                          color: '#1565c0',
                                          padding: '2px 6px',
                                          borderRadius: '8px',
                                          fontSize: '10px',
                                          fontWeight: '600',
                                          display: 'inline-block'
                                        }}>
                                          {aspect.first_aspected_planets.join(', ')}
                                        </span>
                                      )}
                                      {aspect.first_aspected_houses.length > 0 && (
                                        <span style={{
                                          backgroundColor: '#ffebee',
                                          color: '#c62828',
                                          padding: '2px 6px',
                                          borderRadius: '8px',
                                          fontSize: '10px',
                                          fontWeight: '600',
                                          display: 'inline-block'
                                        }}>
                                          {aspect.first_aspected_houses.map(h => `H${h}`).join(', ')}
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <span style={{ color: '#ccc' }}>—</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : null}

                  {/* Dasha Tab */}
                  {activeTab === 'dasha' && dashaLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                      <p style={{ fontSize: '16px', color: '#999' }}>⏳ Loading...</p>
                    </div>
                  ) : activeTab === 'dasha' && dashaData && dashaData.currentDasha ? (
                    <div>
                      <h3 style={{ color: '#333', marginBottom: '20px' }}>⏰ Dasha Periods</h3>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '15px' }}>
                        {/* Mahadasha */}
                        <div style={{
                          border: '2px solid #d32f2f',
                          borderRadius: '12px',
                          padding: '16px',
                          backgroundColor: '#ffebee'
                        }}>
                          <h4 style={{ color: '#c62828', marginTop: 0, fontSize: '15px', marginBottom: '10px' }}>🔴 Mahadasha: {dashaData.currentDasha.mahadasha.name}</h4>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            <p style={{ margin: '4px 0' }}><strong>Start:</strong> {new Date(dashaData.currentDasha.mahadasha.start).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                            <p style={{ margin: '4px 0' }}><strong>End:</strong> {new Date(dashaData.currentDasha.mahadasha.end).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                          </div>
                        </div>

                        {/* Antardasha */}
                        <div style={{
                          border: '2px solid #f57c00',
                          borderRadius: '12px',
                          padding: '16px',
                          backgroundColor: '#fff3e0'
                        }}>
                          <h4 style={{ color: '#e65100', marginTop: 0, fontSize: '15px', marginBottom: '10px' }}>🟠 Antardasha: {dashaData.currentDasha.antardasha.name}</h4>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            <p style={{ margin: '4px 0' }}><strong>Start:</strong> {new Date(dashaData.currentDasha.antardasha.start).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                            <p style={{ margin: '4px 0' }}><strong>End:</strong> {new Date(dashaData.currentDasha.antardasha.end).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                          </div>
                        </div>

                        {/* Pratyantardasha */}
                        <div style={{
                          border: '2px solid #7b1fa2',
                          borderRadius: '12px',
                          padding: '16px',
                          backgroundColor: '#f3e5f5'
                        }}>
                          <h4 style={{ color: '#6a1b9a', marginTop: 0, fontSize: '15px', marginBottom: '10px' }}>🟣 Pratyantardasha: {dashaData.currentDasha.pratyantardasha.name}</h4>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            <p style={{ margin: '4px 0' }}><strong>Start:</strong> {new Date(dashaData.currentDasha.pratyantardasha.start).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                            <p style={{ margin: '4px 0' }}><strong>End:</strong> {new Date(dashaData.currentDasha.pratyantardasha.end).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {/* Janmakshar Tab */}
                  {activeTab === 'janmakshar' && janmaksharLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                      <p style={{ fontSize: '16px', color: '#999' }}>⏳ Loading...</p>
                    </div>
                  ) : activeTab === 'janmakshar' && janmaksharData && janmaksharData.data ? (
                    <div>
                      <h3 style={{ color: '#333', marginBottom: '20px' }}> Birth Details</h3>

                      {/* Janmakshar Display */}
                      <div style={{
                        background: 'linear-gradient(135deg, #e8d5f2 0%, #f3e5f5 100%)',
                        border: '2px solid #9c27b0',
                        borderRadius: '12px',
                        padding: '25px',
                        textAlign: 'center',
                        marginBottom: '20px'
                      }}>
                        <p style={{ margin: '0 0 12px 0', fontSize: '12px', color: '#666', fontWeight: '600', textTransform: 'uppercase' }}>Birth Syllable</p>
                        <p style={{
                          margin: '0 0 10px 0',
                          fontSize: isMobile ? '44px' : '64px',
                          fontWeight: 'bold',
                          color: '#6a1b9a',
                          fontFamily: 'serif'
                        }}>
                          {janmaksharData.data.janmakshar}
                        </p>
                        <p style={{ margin: 0, fontSize: '13px', color: '#666' }}>
                          <strong>Charan:</strong> {janmaksharData.data.charan}
                        </p>
                      </div>

                      {/* Birth Details Grid */}
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
                        gap: '12px',
                        marginBottom: '15px'
                      }}>
                        {/* Nakshatra */}
                        <div style={{
                          border: '2px solid #9c27b0',
                          borderRadius: '10px',
                          padding: '15px',
                          backgroundColor: '#f3e5f5'
                        }}>
                          <h4 style={{ color: '#6a1b9a', marginTop: 0, fontSize: '14px', marginBottom: '8px' }}>⭐ Nakshatra</h4>
                          <p style={{ margin: '0 0 6px 0', fontSize: '13px', fontWeight: 'bold', color: '#6a1b9a' }}>
                            {janmaksharData.data.birth_details.nakshatra.name}
                          </p>
                          <p style={{ margin: '4px 0', fontSize: '11px', color: '#666' }}>
                            <strong>Lord:</strong> {janmaksharData.data.birth_details.nakshatra.lord.name}
                          </p>
                          <p style={{ margin: '0', fontSize: '11px', color: '#666' }}>
                            <strong>Pada:</strong> {janmaksharData.data.birth_details.nakshatra.pada}
                          </p>
                        </div>

                        {/* Chandra Rasi */}
                        <div style={{
                          border: '2px solid #2196F3',
                          borderRadius: '10px',
                          padding: '15px',
                          backgroundColor: '#e3f2fd'
                        }}>
                          <h4 style={{ color: '#1565c0', marginTop: 0, fontSize: '14px', marginBottom: '8px' }}>🌙 Chandra Rasi</h4>
                          <p style={{ margin: '0 0 6px 0', fontSize: '13px', fontWeight: 'bold', color: '#1565c0' }}>
                            {janmaksharData.data.birth_details.chandra_rasi.name}
                          </p>
                          <p style={{ margin: '0', fontSize: '11px', color: '#666' }}>
                            <strong>Lord:</strong> {janmaksharData.data.birth_details.chandra_rasi.lord.name}
                          </p>
                        </div>

                        {/* Surya Rasi */}
                        <div style={{
                          border: '2px solid #ff9800',
                          borderRadius: '10px',
                          padding: '15px',
                          backgroundColor: '#fff3e0'
                        }}>
                          <h4 style={{ color: '#e65100', marginTop: 0, fontSize: '14px', marginBottom: '8px' }}>☀️ Surya Rasi</h4>
                          <p style={{ margin: '0 0 6px 0', fontSize: '13px', fontWeight: 'bold', color: '#e65100' }}>
                            {janmaksharData.data.birth_details.soorya_rasi.name}
                          </p>
                          <p style={{ margin: '0', fontSize: '11px', color: '#666' }}>
                            <strong>Lord:</strong> {janmaksharData.data.birth_details.soorya_rasi.lord.name}
                          </p>
                        </div>

                        {/* Zodiac */}
                        <div style={{
                          border: '2px solid #4CAF50',
                          borderRadius: '10px',
                          padding: '15px',
                          backgroundColor: '#f1f8f4'
                        }}>
                          <h4 style={{ color: '#2e7d32', marginTop: 0, fontSize: '14px', marginBottom: '8px' }}>♈ Zodiac</h4>
                          <p style={{ margin: '0', fontSize: '13px', fontWeight: 'bold', color: '#2e7d32' }}>
                            {janmaksharData.data.birth_details.zodiac.name}
                          </p>
                        </div>
                      </div>

                      {/* Additional Info */}
                      {/* {janmaksharData.data.birth_details.additional_info && (
                        <div style={{
                          border: '1px solid #ddd',
                          borderRadius: '10px',
                          padding: '15px',
                          backgroundColor: '#fafafa',
                          maxHeight: '200px',
                          overflowY: 'auto'
                        }}>
                          <h4 style={{ color: '#333', marginTop: 0, fontSize: '13px', marginBottom: '10px' }}>📋 Info</h4>
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
                            gap: '10px'
                          }}>
                            {Object.entries(janmaksharData.data.birth_details.additional_info).map(([key, value]) => (
                              <div key={key} style={{
                                padding: '8px',
                                backgroundColor: 'white',
                                borderRadius: '6px',
                                border: '1px solid #e0e0e0'
                              }}>
                                <p style={{ margin: '0 0 4px 0', fontSize: '10px', color: '#999', fontWeight: '600', textTransform: 'uppercase' }}>
                                  {key.replace(/_/g, ' ')}
                                </p>
                                <p style={{ margin: 0, fontSize: '12px', color: '#333', fontWeight: '500' }}>
                                  {value}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )} */}
                    </div>
                  ) : null}

                  {/* Yogas Tab */}
                  {activeTab === 'yogas' && yogasLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                      <p style={{ fontSize: '16px', color: '#999' }}>⏳ Loading...</p>
                    </div>
                  ) : activeTab === 'yogas' && yogasData && yogasData.data && yogasData.data.yogas ? (
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <h3 style={{ color: '#333', margin: 0, fontSize: isSmallMobile ? '16px' : '18px' }}>✨ Astrological Yogas</h3>
                          <span style={{
                            backgroundColor: '#ede9fe',
                            color: '#5b21b6',
                            padding: '4px 10px',
                            borderRadius: '999px',
                            fontSize: '12px',
                            fontWeight: '700'
                          }}>
                            {yogasData.data.yogas.length} Found
                          </span>
                        </div>

                        <div style={{
                          display: 'inline-flex',
                          backgroundColor: '#f1f5f9',
                          padding: '3px',
                          borderRadius: '999px',
                          border: '1px solid #e2e8f0',
                          gap: '2px'
                        }}>
                          {[
                            { key: 'en', label: 'English' },
                            { key: 'mr', label: 'Marathi' }
                          ].map((lang) => (
                            <button
                              key={lang.key}
                              type="button"
                              onClick={() => setYogaLanguage(lang.key)}
                              style={{
                                border: 'none',
                                borderRadius: '999px',
                                padding: '5px 12px',
                                fontSize: '12px',
                                fontWeight: yogaLanguage === lang.key ? '700' : '500',
                                cursor: 'pointer',
                                backgroundColor: yogaLanguage === lang.key ? '#673AB7' : 'transparent',
                                color: yogaLanguage === lang.key ? '#ffffff' : '#475569',
                                transition: 'all 0.2s ease'
                              }}
                            >
                              {lang.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {yogasData.data.yogas.length > 0 ? (
                        <div style={{
                          display: 'grid',
                          gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, minmax(0, 1fr))',
                          gap: '10px'
                        }}>
                          {yogasData.data.yogas.map((yoga, idx) => {
                            const palette = YOGA_CARD_PALETTES[idx % YOGA_CARD_PALETTES.length]
                            const displayText = yogaLanguage === 'mr'
                              ? (yoga.description_mr || yoga.description_en || yoga.description)
                              : (yoga.description_en || yoga.description || yoga.description_mr)

                            return (
                              <div key={idx} style={{
                                border: `1px solid ${palette.border}`,
                                borderLeft: `3px solid ${palette.accent}`,
                                borderRadius: '10px',
                                padding: '10px 12px',
                                backgroundColor: palette.bg,
                                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                                textAlign: 'left',
                                display: 'flex',
                                alignItems: 'flex-start',
                                justifyContent: 'space-between',
                                gap: '10px'
                              }}>
                                <p style={{
                                  color: palette.text,
                                  fontSize: '12px',
                                  fontWeight: '500',
                                  margin: 0,
                                  lineHeight: '1.45',
                                  flex: 1
                                }}>
                                  {displayText}
                                </p>

                                <button
                                  type="button"
                                  onClick={() => setSelectedYogaForExplain({ ...yoga, _palette: palette })}
                                  title={yogaLanguage === 'mr' ? 'स्पष्टीकरण पहा' : 'Explain why this yoga formed'}
                                  aria-label="Explain"
                                  style={{
                                    flexShrink: 0,
                                    width: '28px',
                                    height: '28px',
                                    borderRadius: '8px',
                                    border: `1px solid ${palette.border}`,
                                    backgroundColor: palette.btnBg,
                                    color: palette.accent,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    padding: 0,
                                    transition: 'transform 0.15s ease'
                                  }}
                                  onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.06)')}
                                  onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                                >
                                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M9 18h6" />
                                    <path d="M10 22h4" />
                                    <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
                                  </svg>
                                </button>
                              </div>
                            )
                          })}
                        </div>
                      ) : (
                        <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                          <p style={{ fontSize: '16px', color: '#999' }}>No yogas found in your birth chart</p>
                        </div>
                      )}
                    </div>
                  ) : activeTab === 'yogas' ? (
                    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                      <p style={{ fontSize: '16px', color: '#999' }}>No data available</p>
                    </div>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        </div>
        <SignsAndPlanets />
        </>
        )}

        {selectedYogaForExplain && (() => {
          const modalPalette = selectedYogaForExplain._palette || {
            bg: '#faf5ff',
            border: '#e9d5ff',
            accent: '#673AB7',
            text: '#5b21b6',
            btnBg: '#ede9fe'
          }
          const modalTitle = yogaLanguage === 'mr'
            ? (selectedYogaForExplain.name_mr || selectedYogaForExplain.name_en || selectedYogaForExplain.name)
            : (selectedYogaForExplain.name_en || selectedYogaForExplain.name || selectedYogaForExplain.name_mr)
          const modalDesc = yogaLanguage === 'mr'
            ? (selectedYogaForExplain.description_mr || selectedYogaForExplain.description_en || selectedYogaForExplain.description)
            : (selectedYogaForExplain.description_en || selectedYogaForExplain.description || selectedYogaForExplain.description_mr)
          const modalExplanation = yogaLanguage === 'mr'
            ? (selectedYogaForExplain.explanation_mr || selectedYogaForExplain.explanation_en || 'तुमच्या कुंडलीतील ग्रह आणि भाव यांच्या स्थानांवरून हा योग तयार झाला आहे.')
            : (selectedYogaForExplain.explanation_en || selectedYogaForExplain.explanation_mr || 'This yoga is formed based on the planetary positions and house placements in your kundli.')

          return (
            <div
              role="dialog"
              aria-modal="true"
              onClick={() => setSelectedYogaForExplain(null)}
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(15, 23, 42, 0.5)',
                backdropFilter: 'blur(3px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
                zIndex: 9999
              }}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  maxWidth: '480px',
                  width: '100%',
                  boxShadow: '0 20px 50px rgba(15, 23, 42, 0.25)',
                  border: `1px solid ${modalPalette.border}`,
                  overflow: 'hidden',
                  textAlign: 'left'
                }}
              >
                <div style={{
                  backgroundColor: modalPalette.bg,
                  borderBottom: `1px solid ${modalPalette.border}`,
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <span style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '8px',
                      backgroundColor: modalPalette.btnBg,
                      color: modalPalette.accent,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 18h6" />
                        <path d="M10 22h4" />
                        <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
                      </svg>
                    </span>
                    <h4 style={{
                      margin: 0,
                      fontSize: '15px',
                      fontWeight: '700',
                      color: modalPalette.text,
                      lineHeight: '1.3'
                    }}>
                      {modalTitle || 'Yoga Explanation'}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedYogaForExplain(null)}
                    aria-label="Close"
                    style={{
                      border: 'none',
                      backgroundColor: 'transparent',
                      color: '#64748b',
                      fontSize: '18px',
                      lineHeight: 1,
                      cursor: 'pointer',
                      padding: '4px'
                    }}
                  >
                    ✕
                  </button>
                </div>

                <div style={{ padding: '18px' }}>
                  {modalDesc && (
                    <p style={{
                      margin: '0 0 14px 0',
                      fontSize: '13px',
                      color: '#334155',
                      lineHeight: '1.55'
                    }}>
                      {modalDesc}
                    </p>
                  )}

                  <div style={{
                    backgroundColor: modalPalette.bg,
                    border: `1px solid ${modalPalette.border}`,
                    borderLeft: `4px solid ${modalPalette.accent}`,
                    borderRadius: '10px',
                    padding: '12px 14px'
                  }}>
                    <div style={{
                      fontSize: '11px',
                      fontWeight: '700',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: modalPalette.accent,
                      marginBottom: '6px'
                    }}>
                      {yogaLanguage === 'mr' ? 'तुमच्या कुंडलीत हा योग का तयार झाला?' : 'Why this yoga formed in your Kundli'}
                    </div>
                    <p style={{
                      margin: 0,
                      fontSize: '13.5px',
                      fontWeight: '600',
                      color: modalPalette.text,
                      lineHeight: '1.55'
                    }}>
                      {modalExplanation}
                    </p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                    <button
                      type="button"
                      onClick={() => setSelectedYogaForExplain(null)}
                      style={{
                        border: 'none',
                        borderRadius: '8px',
                        padding: '8px 16px',
                        backgroundColor: modalPalette.accent,
                        color: '#ffffff',
                        fontSize: '13px',
                        fontWeight: '600',
                        cursor: 'pointer'
                      }}
                    >
                      {yogaLanguage === 'mr' ? 'बंद करा' : 'Close'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )
        })()}

        {pdfExportData && (() => {
          const { chartPngUrl, kundliPayload, dashaPayload, janmaksharPayload } = pdfExportData
          const exList = kundliPayload?.data?.exaltation_debilitation || []
          const exaltedPlanets = exList.filter((p) => p && p.is_exalted === true)
          const debilitatedPlanets = exList.filter((p) => p && p.is_debilitated === true)
          const aspectsList = kundliPayload?.data?.aspects || []
          const currentDasha = dashaPayload?.currentDasha || null
          const janmaksharInfo = janmaksharPayload?.data || null
          const yogasList = kundliPayload?.data?.yogas || []
          const yogaRows = []
          for (let i = 0; i < yogasList.length; i += 2) {
            yogaRows.push(yogasList.slice(i, i + 2))
          }
          const formattedTime = lastFormData
            ? `${String(lastFormData.hour).padStart(2, '0')}:${String(lastFormData.minute).padStart(2, '0')}`
            : `${formData.hour}:${formData.minute}`
          const page2FirstBlock = exList.length > 0
            ? 'planets'
            : aspectsList.length > 0
              ? 'aspects'
              : currentDasha
                ? 'dasha'
                : null

          const sectionHeadingStyle = {
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            margin: '0 0 10px 0',
            paddingBottom: '6px',
            borderBottom: '1px solid #e2e8f0'
          }
          const sectionAccentBarStyle = (color = '#4f46e5') => ({
            width: '4px',
            height: '18px',
            borderRadius: '4px',
            backgroundColor: color,
            flexShrink: 0
          })
          const sectionTitleTextStyle = {
            margin: 0,
            fontSize: '16px',
            fontWeight: '700',
            color: '#0f172a',
            letterSpacing: '-0.01em'
          }

          return (
            <div
              id="kundli-full-pdf-container"
              style={{
                position: 'fixed',
                left: '-12000px',
                top: 0,
                width: '794px',
                backgroundColor: '#ffffff',
                padding: '8px',
                fontFamily: "'Segoe UI', 'Nirmala UI', 'Noto Sans Devanagari', Tahoma, Geneva, Verdana, sans-serif",
                color: '#1e293b',
                zIndex: -1
              }}
            >
              {/* Page 1, Block 1: Report Banner & Birth Summary */}
              <div data-pdf-block="header" data-pdf-gap="5" style={{ paddingBottom: '4px' }}>
                <div style={{
                  background: 'linear-gradient(135deg, #581c87 0%, #7e22ce 55%, #9333ea 100%)',
                  borderRadius: '14px',
                  padding: '18px 22px',
                  color: '#ffffff',
                  marginBottom: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                  borderBottom: '3px solid #f59e0b'
                }}>
                  <div>
                    <h1 style={{ margin: '0 0 4px 0', fontSize: '23px', fontWeight: '700', letterSpacing: '-0.01em' }}>
                      Kundli Report
                    </h1>
                    <p style={{ margin: 0, fontSize: '12.5px', color: '#f3e8ff' }}>
                      Vedic Birth Chart, Planetary Positions, Aspects, Dasha, Birth Details &amp; Yogas
                    </p>
                  </div>
                  <div style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.14)',
                    border: '1px solid rgba(255, 255, 255, 0.28)',
                    borderRadius: '999px',
                    padding: '6px 12px',
                    fontSize: '11.5px',
                    fontWeight: '600',
                    whiteSpace: 'nowrap',
                    color: '#f8fafc'
                  }}>
                    Generated on {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </div>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1.1fr 0.9fr 0.7fr 1.5fr',
                  backgroundColor: '#faf5ff',
                  border: '1px solid #e9d5ff',
                  borderRadius: '10px',
                  overflow: 'hidden'
                }}>
                  <div style={{ padding: '11px 14px', borderRight: '1px solid #e9d5ff' }}>
                    <div style={{ fontSize: '10px', color: '#6b7280', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Name</div>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: '#4c1d95', marginTop: '3px' }}>{formData.name || 'N/A'}</div>
                  </div>
                  <div style={{ padding: '11px 14px', borderRight: '1px solid #e9d5ff' }}>
                    <div style={{ fontSize: '10px', color: '#6b7280', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Birth Date</div>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: '#4c1d95', marginTop: '3px' }}>{formData.date || 'N/A'}</div>
                  </div>
                  <div style={{ padding: '11px 14px', borderRight: '1px solid #e9d5ff' }}>
                    <div style={{ fontSize: '10px', color: '#6b7280', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Birth Time</div>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: '#4c1d95', marginTop: '3px' }}>{formattedTime}</div>
                  </div>
                  <div style={{ padding: '11px 14px' }}>
                    <div style={{ fontSize: '10px', color: '#6b7280', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Birth Place</div>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#4c1d95', marginTop: '3px', lineHeight: '1.35' }}>
                      {locationData?.name || formData.place || 'N/A'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Page 1, Block 2: Birth Chart */}
              <div data-pdf-block="chart" data-pdf-gap="5" style={{
                border: '1px solid #cbd5e1',
                borderRadius: '12px',
                padding: '14px 16px 16px 16px',
                backgroundColor: '#ffffff'
              }}>
                <div style={sectionHeadingStyle}>
                  <span style={sectionAccentBarStyle('#7e22ce')} />
                  <h3 style={sectionTitleTextStyle}>Your Birth Chart</h3>
                </div>
                <div style={{ textAlign: 'center', paddingTop: '4px' }}>
                  <div style={{
                    display: 'inline-block',
                    border: '1px solid #cbd5e1',
                    borderRadius: '12px',
                    padding: '10px',
                    backgroundColor: '#ffffff',
                    boxShadow: '0 1px 4px rgba(15, 23, 42, 0.05)'
                  }}>
                    <div data-pdf-chart-slot="true" style={{ width: '320px', height: '320px', display: 'inline-block' }}>
                      {chartPngUrl ? (
                        <img src={chartPngUrl} alt="Birth Chart" style={{ width: '320px', height: '320px', display: 'block' }} />
                      ) : (
                        <div
                          style={{ width: '320px', height: '320px', display: 'inline-block' }}
                          dangerouslySetInnerHTML={{ __html: normalizeSvgForPdf(chartData?.svgRaw || '', 320) }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Page 1, Block 3: Birth Details (Janmakshar + Nakshatra / Rasi / Zodiac) */}
              {janmaksharInfo && (
                <div data-pdf-block="details" data-pdf-gap="5" style={{
                  border: '1px solid #cbd5e1',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  backgroundColor: '#ffffff'
                }}>
                  <div style={sectionHeadingStyle}>
                    <span style={sectionAccentBarStyle('#7c3aed')} />
                    <h3 style={sectionTitleTextStyle}>Birth Details</h3>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '12px', alignItems: 'stretch' }}>
                    <div style={{
                      background: 'linear-gradient(160deg, #faf5ff 0%, #f3e8ff 100%)',
                      border: '1px solid #d8b4fe',
                      borderTop: '4px solid #7c3aed',
                      borderRadius: '10px',
                      padding: '16px 12px',
                      textAlign: 'center',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center'
                    }}>
                      <p style={{
                        margin: '0 0 8px 0',
                        fontSize: '11px',
                        color: '#6b21a8',
                        fontWeight: '700',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em'
                      }}>
                        Birth Syllable
                      </p>
                      <p style={{
                        margin: '0 0 10px 0',
                        fontSize: '42px',
                        fontWeight: '700',
                        color: '#581c87',
                        lineHeight: '1.1',
                        fontFamily: "'Nirmala UI', 'Noto Sans Devanagari', serif"
                      }}>
                        {janmaksharInfo.janmakshar}
                      </p>
                      <span style={{
                        display: 'inline-block',
                        backgroundColor: '#ffffff',
                        border: '1px solid #d8b4fe',
                        borderRadius: '999px',
                        padding: '4px 12px',
                        fontSize: '12px',
                        color: '#581c87',
                        fontWeight: '600'
                      }}>
                        Charan: {janmaksharInfo.charan}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <div style={{
                        border: '1px solid #e2e8f0',
                        borderLeft: '4px solid #9333ea',
                        borderRadius: '8px',
                        padding: '11px 13px',
                        backgroundColor: '#fcfaff'
                      }}>
                        <div style={{ fontSize: '11px', fontWeight: '700', color: '#7e22ce', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
                          Nakshatra
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', marginBottom: '4px' }}>
                          {janmaksharInfo.birth_details?.nakshatra?.name}
                        </div>
                        <div style={{ fontSize: '12px', color: '#475569', lineHeight: '1.45' }}>
                          <div><strong>Lord:</strong> {janmaksharInfo.birth_details?.nakshatra?.lord?.name}</div>
                          <div><strong>Pada:</strong> {janmaksharInfo.birth_details?.nakshatra?.pada}</div>
                        </div>
                      </div>

                      <div style={{
                        border: '1px solid #e2e8f0',
                        borderLeft: '4px solid #2563eb',
                        borderRadius: '8px',
                        padding: '11px 13px',
                        backgroundColor: '#f8fbff'
                      }}>
                        <div style={{ fontSize: '11px', fontWeight: '700', color: '#1d4ed8', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
                          Chandra Rasi
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', marginBottom: '4px' }}>
                          {janmaksharInfo.birth_details?.chandra_rasi?.name}
                        </div>
                        <div style={{ fontSize: '12px', color: '#475569', lineHeight: '1.45' }}>
                          <strong>Lord:</strong> {janmaksharInfo.birth_details?.chandra_rasi?.lord?.name}
                        </div>
                      </div>

                      <div style={{
                        border: '1px solid #e2e8f0',
                        borderLeft: '4px solid #ea580c',
                        borderRadius: '8px',
                        padding: '11px 13px',
                        backgroundColor: '#fffaf5'
                      }}>
                        <div style={{ fontSize: '11px', fontWeight: '700', color: '#c2410c', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
                          Surya Rasi
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a', marginBottom: '4px' }}>
                          {janmaksharInfo.birth_details?.soorya_rasi?.name}
                        </div>
                        <div style={{ fontSize: '12px', color: '#475569', lineHeight: '1.45' }}>
                          <strong>Lord:</strong> {janmaksharInfo.birth_details?.soorya_rasi?.lord?.name}
                        </div>
                      </div>

                      <div style={{
                        border: '1px solid #e2e8f0',
                        borderLeft: '4px solid #16a34a',
                        borderRadius: '8px',
                        padding: '11px 13px',
                        backgroundColor: '#f7fdf9'
                      }}>
                        <div style={{ fontSize: '11px', fontWeight: '700', color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '4px' }}>
                          Zodiac
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: '700', color: '#0f172a' }}>
                          {janmaksharInfo.birth_details?.zodiac?.name}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Page 2, Block 4: Planetary Positions */}
              {exList.length > 0 && (
                <div
                  data-pdf-block="planets"
                  data-pdf-page-break={page2FirstBlock === 'planets' ? 'before' : undefined}
                  data-pdf-gap="6"
                  style={{
                    border: '1px solid #cbd5e1',
                    borderRadius: '12px',
                    padding: '14px 16px',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <div style={sectionHeadingStyle}>
                    <span style={sectionAccentBarStyle('#059669')} />
                    <h3 style={sectionTitleTextStyle}>Planetary Positions</h3>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div style={{
                      border: '1px solid #bbf7d0',
                      borderTop: '3px solid #16a34a',
                      borderRadius: '10px',
                      backgroundColor: '#ffffff',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        backgroundColor: '#f0fdf4',
                        padding: '9px 13px',
                        borderBottom: '1px solid #dcfce7',
                        fontSize: '13.5px',
                        fontWeight: '700',
                        color: '#166534'
                      }}>
                        Exalted
                      </div>
                      <div style={{ padding: '10px 12px' }}>
                        {exaltedPlanets.length > 0 ? (
                          <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
                            {exaltedPlanets.map((planet, idx) => (
                              <li key={idx} style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '7px 10px',
                                marginBottom: idx < exaltedPlanets.length - 1 ? '6px' : 0,
                                borderRadius: '6px',
                                backgroundColor: '#f8fafc',
                                border: '1px solid #e2e8f0',
                                color: '#0f172a',
                                fontSize: '13px',
                                fontWeight: '600'
                              }}>
                                <span>{planet.planet_name}</span>
                                <span style={{
                                  backgroundColor: '#dcfce7',
                                  color: '#166534',
                                  padding: '2px 9px',
                                  borderRadius: '999px',
                                  fontSize: '11.5px',
                                  fontWeight: '700'
                                }}>
                                  {planet.sign}
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p style={{ color: '#94a3b8', fontStyle: 'italic', margin: '4px 0', fontSize: '12.5px' }}>None</p>
                        )}
                      </div>
                    </div>

                    <div style={{
                      border: '1px solid #fecdd3',
                      borderTop: '3px solid #dc2626',
                      borderRadius: '10px',
                      backgroundColor: '#ffffff',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        backgroundColor: '#fff1f2',
                        padding: '9px 13px',
                        borderBottom: '1px solid #ffe4e6',
                        fontSize: '13.5px',
                        fontWeight: '700',
                        color: '#9f1239'
                      }}>
                        Debilitated
                      </div>
                      <div style={{ padding: '10px 12px' }}>
                        {debilitatedPlanets.length > 0 ? (
                          <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
                            {debilitatedPlanets.map((planet, idx) => (
                              <li key={idx} style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '7px 10px',
                                marginBottom: idx < debilitatedPlanets.length - 1 ? '6px' : 0,
                                borderRadius: '6px',
                                backgroundColor: '#f8fafc',
                                border: '1px solid #e2e8f0',
                                color: '#0f172a',
                                fontSize: '13px',
                                fontWeight: '600'
                              }}>
                                <span>{planet.planet_name}</span>
                                <span style={{
                                  backgroundColor: '#ffe4e6',
                                  color: '#9f1239',
                                  padding: '2px 9px',
                                  borderRadius: '999px',
                                  fontSize: '11.5px',
                                  fontWeight: '700'
                                }}>
                                  {planet.sign}
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p style={{ color: '#94a3b8', fontStyle: 'italic', margin: '4px 0', fontSize: '12.5px' }}>None</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Page 2, Block 5: Planetary Aspects Table */}
              {aspectsList.length > 0 && (
                <div
                  data-pdf-block="aspects"
                  data-pdf-page-break={page2FirstBlock === 'aspects' ? 'before' : undefined}
                  data-pdf-gap="6"
                  style={{
                    border: '1px solid #cbd5e1',
                    borderRadius: '12px',
                    padding: '14px 16px',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <div style={sectionHeadingStyle}>
                    <span style={sectionAccentBarStyle('#7e22ce')} />
                    <h3 style={sectionTitleTextStyle}>Planetary Aspects</h3>
                  </div>
                  <div style={{
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    overflow: 'hidden'
                  }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#581c87', color: '#ffffff' }}>
                          <th style={{ padding: '10px 12px', textAlign: 'left', fontWeight: '700', fontSize: '12px', letterSpacing: '0.03em' }}>Planet</th>
                          <th style={{ padding: '10px 6px', textAlign: 'center', fontWeight: '700' }}>
                            <span style={{ backgroundColor: '#dc2626', color: '#ffffff', padding: '3px 10px', borderRadius: '999px', fontSize: '11px' }}>100%</span>
                          </th>
                          <th style={{ padding: '10px 6px', textAlign: 'center', fontWeight: '700' }}>
                            <span style={{ backgroundColor: '#db2777', color: '#ffffff', padding: '3px 10px', borderRadius: '999px', fontSize: '11px' }}>75%</span>
                          </th>
                          <th style={{ padding: '10px 6px', textAlign: 'center', fontWeight: '700' }}>
                            <span style={{ backgroundColor: '#ea580c', color: '#ffffff', padding: '3px 10px', borderRadius: '999px', fontSize: '11px' }}>50%</span>
                          </th>
                          <th style={{ padding: '10px 6px', textAlign: 'center', fontWeight: '700' }}>
                            <span style={{ backgroundColor: '#d97706', color: '#ffffff', padding: '3px 10px', borderRadius: '999px', fontSize: '11px' }}>25%</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {aspectsList.map((aspect, idx) => (
                          <tr key={idx} style={{
                            backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                            borderTop: '1px solid #e2e8f0'
                          }}>
                            <td style={{
                              padding: '9px 12px',
                              fontWeight: '700',
                              backgroundColor: idx % 2 === 0 ? '#faf5ff' : '#f3e8ff',
                              borderRight: '1px solid #e9d5ff',
                              color: '#4c1d95',
                              textAlign: 'left',
                              whiteSpace: 'nowrap',
                              fontSize: '12.5px'
                            }}>
                              {aspect.planet_name}
                            </td>
                            {aspectStrengthConfigs.map((strength) => {
                              const pList = aspect[strength.planetKey] || []
                              const hList = aspect[strength.houseKey] || []
                              return (
                                <td key={strength.key} style={{ padding: '7px 6px', textAlign: 'center', fontSize: '11.5px', color: '#475569', borderRight: '1px solid #f1f5f9' }}>
                                  {pList.length > 0 || hList.length > 0 ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
                                      {pList.length > 0 && (
                                        <span style={{
                                          backgroundColor: '#eff6ff',
                                          border: '1px solid #bfdbfe',
                                          color: '#1d4ed8',
                                          padding: '2px 8px',
                                          borderRadius: '6px',
                                          fontSize: '11px',
                                          fontWeight: '600'
                                        }}>
                                          {pList.join(', ')}
                                        </span>
                                      )}
                                      {hList.length > 0 && (
                                        <span style={{
                                          backgroundColor: '#fef2f2',
                                          border: '1px solid #fecaca',
                                          color: '#b91c1c',
                                          padding: '2px 8px',
                                          borderRadius: '6px',
                                          fontSize: '11px',
                                          fontWeight: '600'
                                        }}>
                                          {hList.map((h) => `H${h}`).join(', ')}
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <span style={{ color: '#cbd5e1', fontWeight: '600' }}>—</span>
                                  )}
                                </td>
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Page 2, Block 6: Dasha Periods */}
              {currentDasha && (
                <div
                  data-pdf-block="dasha"
                  data-pdf-page-break={page2FirstBlock === 'dasha' ? 'before' : undefined}
                  data-pdf-gap="6"
                  style={{
                    border: '1px solid #cbd5e1',
                    borderRadius: '12px',
                    padding: '14px 16px',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <div style={sectionHeadingStyle}>
                    <span style={sectionAccentBarStyle('#d97706')} />
                    <h3 style={sectionTitleTextStyle}>Dasha Periods</h3>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '12px' }}>
                    {currentDasha.mahadasha && (
                      <div style={{
                        border: '1px solid #fecaca',
                        borderTop: '4px solid #dc2626',
                        borderRadius: '10px',
                        backgroundColor: '#ffffff',
                        overflow: 'hidden'
                      }}>
                        <div style={{ backgroundColor: '#fef2f2', padding: '10px 12px', borderBottom: '1px solid #fee2e2' }}>
                          <div style={{ fontSize: '10.5px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#b91c1c' }}>
                            Mahadasha
                          </div>
                          <div style={{ fontSize: '15px', fontWeight: '700', color: '#7f1d1d', marginTop: '2px' }}>
                            {currentDasha.mahadasha.name}
                          </div>
                        </div>
                        <div style={{ padding: '10px 12px', fontSize: '12px', color: '#334155', lineHeight: '1.6' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                            <strong style={{ color: '#64748b' }}>Start:</strong>
                            <span style={{ fontWeight: '600' }}>{new Date(currentDasha.mahadasha.start).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginTop: '3px' }}>
                            <strong style={{ color: '#64748b' }}>End:</strong>
                            <span style={{ fontWeight: '600' }}>{new Date(currentDasha.mahadasha.end).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentDasha.antardasha && (
                      <div style={{
                        border: '1px solid #fed7aa',
                        borderTop: '4px solid #ea580c',
                        borderRadius: '10px',
                        backgroundColor: '#ffffff',
                        overflow: 'hidden'
                      }}>
                        <div style={{ backgroundColor: '#fff7ed', padding: '10px 12px', borderBottom: '1px solid #ffedd5' }}>
                          <div style={{ fontSize: '10.5px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#c2410c' }}>
                            Antardasha
                          </div>
                          <div style={{ fontSize: '15px', fontWeight: '700', color: '#7c2d12', marginTop: '2px' }}>
                            {currentDasha.antardasha.name}
                          </div>
                        </div>
                        <div style={{ padding: '10px 12px', fontSize: '12px', color: '#334155', lineHeight: '1.6' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                            <strong style={{ color: '#64748b' }}>Start:</strong>
                            <span style={{ fontWeight: '600' }}>{new Date(currentDasha.antardasha.start).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginTop: '3px' }}>
                            <strong style={{ color: '#64748b' }}>End:</strong>
                            <span style={{ fontWeight: '600' }}>{new Date(currentDasha.antardasha.end).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {currentDasha.pratyantardasha && (
                      <div style={{
                        border: '1px solid #e9d5ff',
                        borderTop: '4px solid #7c3aed',
                        borderRadius: '10px',
                        backgroundColor: '#ffffff',
                        overflow: 'hidden'
                      }}>
                        <div style={{ backgroundColor: '#faf5ff', padding: '10px 12px', borderBottom: '1px solid #f3e8ff' }}>
                          <div style={{ fontSize: '10.5px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6d28d9' }}>
                            Pratyantardasha
                          </div>
                          <div style={{ fontSize: '15px', fontWeight: '700', color: '#4c1d95', marginTop: '2px' }}>
                            {currentDasha.pratyantardasha.name}
                          </div>
                        </div>
                        <div style={{ padding: '10px 12px', fontSize: '12px', color: '#334155', lineHeight: '1.6' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                            <strong style={{ color: '#64748b' }}>Start:</strong>
                            <span style={{ fontWeight: '600' }}>{new Date(currentDasha.pratyantardasha.start).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginTop: '3px' }}>
                            <strong style={{ color: '#64748b' }}>End:</strong>
                            <span style={{ fontWeight: '600' }}>{new Date(currentDasha.pratyantardasha.end).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Page 3+: Astrological Yogas */}
              {yogasList.length > 0 && (
                <div>
                  <div
                    data-pdf-block="yogas-header"
                    data-pdf-page-break="before"
                    data-pdf-gap="4"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      backgroundColor: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      borderLeft: '4px solid #5b21b6',
                      borderRadius: '10px'
                    }}
                  >
                    <h3 style={{ color: '#0f172a', margin: 0, fontSize: '17px', fontWeight: '700' }}>
                      Astrological Yogas ({yogaLanguage === 'mr' ? 'Marathi' : 'English'})
                    </h3>
                    <span style={{
                      backgroundColor: '#ede9fe',
                      border: '1px solid #ddd6fe',
                      color: '#5b21b6',
                      padding: '4px 12px',
                      borderRadius: '999px',
                      fontSize: '12px',
                      fontWeight: '700'
                    }}>
                      {yogasList.length} Found
                    </span>
                  </div>

                  {yogaRows.map((row, rowIdx) => (
                    <div
                      key={`pdf-yoga-row-${rowIdx}`}
                      data-pdf-block={`yoga-row-${rowIdx}`}
                      data-pdf-gap="3.5"
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                        gap: '12px',
                        alignItems: 'stretch'
                      }}
                    >
                      {row.map((yoga, colIdx) => {
                        const actualIdx = rowIdx * 2 + colIdx
                        const palette = YOGA_CARD_PALETTES[actualIdx % YOGA_CARD_PALETTES.length]
                        const displayText = yogaLanguage === 'mr'
                          ? (yoga.description_mr || yoga.description_en || yoga.description)
                          : (yoga.description_en || yoga.description || yoga.description_mr)
                        const explainText = yogaLanguage === 'mr'
                          ? (yoga.explanation_mr || yoga.explanation_en)
                          : (yoga.explanation_en || yoga.explanation_mr)

                        return (
                          <div
                            key={`pdf-yoga-${actualIdx}`}
                            style={{
                              border: `1px solid ${palette.border}`,
                              borderLeft: `4px solid ${palette.accent}`,
                              borderRadius: '10px',
                              padding: '12px 14px',
                              backgroundColor: '#ffffff',
                              textAlign: 'left',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'flex-start'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                minWidth: '22px',
                                height: '22px',
                                borderRadius: '6px',
                                backgroundColor: palette.btnBg,
                                color: palette.text,
                                fontSize: '11px',
                                fontWeight: '700',
                                marginTop: '1px',
                                flexShrink: 0
                              }}>
                                {String(actualIdx + 1).padStart(2, '0')}
                              </span>
                              <p style={{
                                color: '#0f172a',
                                fontSize: '13px',
                                fontWeight: '600',
                                margin: 0,
                                lineHeight: '1.5'
                              }}>
                                {displayText}
                              </p>
                            </div>
                            {explainText && (
                              <div style={{
                                color: '#475569',
                                fontSize: '12px',
                                margin: '9px 0 0 0',
                                paddingTop: '8px',
                                borderTop: `1px solid ${palette.border}`,
                                lineHeight: '1.5',
                                backgroundColor: palette.bg,
                                borderRadius: '6px',
                                padding: '8px 10px'
                              }}>
                                {explainText}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })()}
      </div>
    </div>
  )
}

export default GenerateKundli

