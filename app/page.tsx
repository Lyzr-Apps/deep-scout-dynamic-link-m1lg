'use client'

import React, { useState, useCallback, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { HiShieldCheck, HiMagnifyingGlass, HiArrowPath, HiExclamationTriangle, HiRocketLaunch, HiGlobeAlt, HiCurrencyRupee, HiCalendarDays, HiUserGroup, HiBuildingOffice2, HiChevronDown, HiChevronUp, HiSignal, HiCpuChip, HiEye, HiCommandLine } from 'react-icons/hi2'
import { GiRadarSweep, GiSubmarine, GiSatelliteCommunication, GiDrone } from 'react-icons/gi'
import { TbDatabaseSearch, TbTargetArrow } from 'react-icons/tb'
import { RiRobot2Line, RiSpyLine } from 'react-icons/ri'

// ---- Constants ----
const AGENT_ID = '699d8533ab180468c6417425'
const DEFAULT_QUERY = 'Find the latest defence technology deals, fundraising rounds, venture capital investments, and M&A activity in India. Include recent Series A, B, C rounds, seed funding, IPOs, and acquisitions in the Indian defence tech sector including drones, electronics, cybersecurity, space tech, naval systems, AI for defence, radar, and communication systems.'

const SECTOR_FILTERS = ['All', 'Drones/UAV', 'Electronics', 'Cybersecurity', 'Space', 'Naval', 'AI/ML', 'Communication']
const DEAL_TYPE_FILTERS = ['All', 'Seed', 'Series A', 'Series B+', 'IPO', 'Acquisition']
const STAGE_FILTERS = ['All', 'Early', 'Growth', 'Late', 'Public']

// ---- Types ----
interface Deal {
  company_name?: string
  deal_type?: string
  amount?: string
  investors?: string
  date?: string
  description?: string
  sector?: string
  stage?: string
  notable_aspects?: string
}

interface AgentResponse {
  summary?: string
  deals?: Deal[]
  total_deals_found?: number
  market_insights?: string
}

// ---- Sample Data ----
const SAMPLE_DATA: AgentResponse = {
  summary: 'The Indian defence technology sector has experienced significant growth in 2024-2025, with over $2.3 billion in cumulative investments. The government\'s push for self-reliance through the Aatmanirbhar Bharat initiative has catalyzed private sector participation, with drone technology and cybersecurity leading the charge. Several notable IPOs and Series B+ rounds have marked the sector\'s maturation.',
  deals: [
    {
      company_name: 'IdeaForge Technology',
      deal_type: 'IPO',
      amount: '$130M (INR 1,080 Cr)',
      investors: 'Public Markets - BSE/NSE',
      date: 'June 2023',
      description: 'India\'s largest manufacturer of unmanned aerial vehicles (UAVs) for defence, homeland security, and industrial applications.',
      sector: 'Drones/UAV',
      stage: 'Public',
      notable_aspects: 'First pure-play drone company to list on Indian exchanges. 90% revenue from defence/security.'
    },
    {
      company_name: 'Tonbo Imaging',
      deal_type: 'Series B',
      amount: '$20M',
      investors: 'Navam Capital, US DFC',
      date: 'Q3 2024',
      description: 'Develops advanced optronics, imaging, and AI systems for defence platforms including thermal sights and targeting systems.',
      sector: 'Electronics',
      stage: 'Growth',
      notable_aspects: 'Products deployed with 15+ armed forces globally. US DFC investment signals strategic importance.'
    },
    {
      company_name: 'Grene Robotics',
      deal_type: 'Series A',
      amount: '$15M',
      investors: 'IDFC First Bank, Indian Angel Network',
      date: 'Q2 2024',
      description: 'Builds AI-powered autonomous defence systems including the INDRAJAAL autonomous dome for border security.',
      sector: 'AI/ML',
      stage: 'Early',
      notable_aspects: 'World\'s first autonomous wide-area anti-drone system covering 2000+ sq km.'
    },
    {
      company_name: 'Data Patterns',
      deal_type: 'Series B+',
      amount: '$85M (IPO Follow-on)',
      investors: 'Goldman Sachs, Nomura',
      date: 'Q1 2024',
      description: 'Designs and manufactures electronic systems for defence and space, including radars and communication systems.',
      sector: 'Electronics',
      stage: 'Late',
      notable_aspects: 'Key supplier to ISRO, BrahMos, and multiple DRDO projects. Revenue tripled post-IPO.'
    },
    {
      company_name: 'CyberNX Technologies',
      deal_type: 'Seed',
      amount: '$3.5M',
      investors: 'Inflexor Ventures, Unicorn India',
      date: 'Q4 2024',
      description: 'Provides cybersecurity solutions tailored for critical defence infrastructure, including SOC services and threat intelligence.',
      sector: 'Cybersecurity',
      stage: 'Early',
      notable_aspects: 'CERT-In empaneled. Securing multiple tier-1 defence contractors.'
    },
    {
      company_name: 'Skyroot Aerospace',
      deal_type: 'Series B',
      amount: '$51M',
      investors: 'GIC Singapore, Bharti Group',
      date: 'Q2 2024',
      description: 'India\'s first private space launch vehicle company. Develops Vikram series of rockets for satellite deployment.',
      sector: 'Space',
      stage: 'Growth',
      notable_aspects: 'Successfully launched India\'s first private rocket Vikram-S. Strategic dual-use capability.'
    },
    {
      company_name: 'Mahindra SEAS',
      deal_type: 'Acquisition',
      amount: '$45M',
      investors: 'Mahindra Defence Systems (Acquirer)',
      date: 'Q3 2024',
      description: 'Naval combat management systems and submarine electronic warfare suites for Indian Navy programs.',
      sector: 'Naval',
      stage: 'Late',
      notable_aspects: 'Part of Mahindra\'s larger defence vertical consolidation strategy.'
    },
    {
      company_name: 'BharatComm Defence',
      deal_type: 'Series A',
      amount: '$8M',
      investors: 'SIDBI Fund, Aavishkaar Capital',
      date: 'Q1 2025',
      description: 'Develops software-defined radios and secure tactical communication systems for defence forces.',
      sector: 'Communication',
      stage: 'Early',
      notable_aspects: 'Make-in-India certified. Field tested with Indian Army in high-altitude conditions.'
    }
  ],
  total_deals_found: 8,
  market_insights: 'The Indian defence tech investment landscape is undergoing a paradigm shift. Key insights: (1) **Government Policy Tailwinds** - The Defence Ministry\'s allocation of 75% of capital procurement budget to domestic vendors is driving unprecedented private sector growth. (2) **Drone Sector Dominance** - Drone and counter-drone technologies accounted for 35% of all defence tech investments in 2024. (3) **Space-Defence Convergence** - Dual-use space technology companies are attracting significant VC interest, with $200M+ deployed in the sector. (4) **Cybersecurity Gap** - Despite being a critical need, cybersecurity in defence remains underfunded, presenting a significant opportunity. (5) **Global Interest** - International investors including Singapore\'s GIC and US DFC are increasingly participating in Indian defence tech rounds, validating the sector\'s strategic importance.'
}

// ---- Helpers ----
function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold text-emerald-400">{part}</strong> : part
  )
}

function getDealTypeBadgeClasses(dealType?: string): string {
  if (!dealType) return 'bg-slate-700 text-slate-300 border-slate-600'
  const dt = dealType.toLowerCase()
  if (dt.includes('seed')) return 'bg-sky-900/60 text-sky-300 border-sky-700'
  if (dt.includes('series a') && !dt.includes('series b')) return 'bg-emerald-900/60 text-emerald-300 border-emerald-700'
  if (dt.includes('series b') || dt.includes('series c') || dt.includes('series d')) return 'bg-green-900/60 text-green-300 border-green-700'
  if (dt.includes('ipo')) return 'bg-amber-900/60 text-amber-300 border-amber-700'
  if (dt.includes('acquisition')) return 'bg-red-900/60 text-red-300 border-red-700'
  return 'bg-purple-900/60 text-purple-300 border-purple-700'
}

function getStageDotColor(stage?: string): string {
  if (!stage) return 'bg-slate-500'
  const s = stage.toLowerCase()
  if (s === 'early') return 'bg-sky-400'
  if (s === 'growth') return 'bg-emerald-400'
  if (s === 'late') return 'bg-amber-400'
  if (s === 'public') return 'bg-purple-400'
  return 'bg-slate-400'
}

function getSectorIcon(sector?: string): React.ReactNode {
  if (!sector) return <HiShieldCheck className="w-3.5 h-3.5" />
  const s = sector.toLowerCase()
  if (s.includes('drone') || s.includes('uav')) return <GiDrone className="w-3.5 h-3.5" />
  if (s.includes('electronic')) return <HiCpuChip className="w-3.5 h-3.5" />
  if (s.includes('cyber')) return <HiCommandLine className="w-3.5 h-3.5" />
  if (s.includes('space')) return <HiRocketLaunch className="w-3.5 h-3.5" />
  if (s.includes('naval')) return <GiSubmarine className="w-3.5 h-3.5" />
  if (s.includes('ai') || s.includes('ml')) return <RiRobot2Line className="w-3.5 h-3.5" />
  if (s.includes('comm')) return <GiSatelliteCommunication className="w-3.5 h-3.5" />
  if (s.includes('radar')) return <GiRadarSweep className="w-3.5 h-3.5" />
  return <HiShieldCheck className="w-3.5 h-3.5" />
}

function matchesFilter(value: string | undefined, filter: string): boolean {
  if (filter === 'All') return true
  if (!value) return false
  const v = value.toLowerCase()
  const f = filter.toLowerCase()

  if (f === 'series b+') {
    return v.includes('series b') || v.includes('series c') || v.includes('series d') || v.includes('series e')
  }
  if (f === 'drones/uav') {
    return v.includes('drone') || v.includes('uav')
  }
  if (f === 'ai/ml') {
    return v.includes('ai') || v.includes('ml') || v.includes('artificial') || v.includes('machine learning')
  }
  return v.includes(f)
}

// ---- Sub Components ----

function DealCard({ deal, expanded, onToggle }: { deal: Deal; expanded: boolean; onToggle: () => void }) {
  return (
    <Card className="bg-slate-800/70 border-slate-700/50 hover:border-emerald-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-900/20 overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base font-bold text-slate-100 flex items-center gap-2">
              <HiBuildingOffice2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate">{deal.company_name ?? 'Unknown Company'}</span>
            </CardTitle>
          </div>
          <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold shrink-0 ${getDealTypeBadgeClasses(deal.deal_type)}`}>
            {deal.deal_type ?? 'N/A'}
          </span>
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        {/* Amount */}
        <div className="flex items-center gap-2">
          <HiCurrencyRupee className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-lg font-bold text-amber-300">{deal.amount ?? 'Undisclosed'}</span>
        </div>

        {/* Investors */}
        {deal.investors && (
          <div className="flex items-start gap-2">
            <HiUserGroup className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span className="text-sm text-slate-300">{deal.investors}</span>
          </div>
        )}

        {/* Date */}
        {deal.date && (
          <div className="flex items-center gap-2">
            <HiCalendarDays className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="text-sm text-slate-400">{deal.date}</span>
          </div>
        )}

        {/* Sector + Stage */}
        <div className="flex items-center gap-2 flex-wrap">
          {deal.sector && (
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-700/60 border border-slate-600/50 px-2 py-0.5 text-xs text-slate-300">
              {getSectorIcon(deal.sector)}
              {deal.sector}
            </span>
          )}
          {deal.stage && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-700/60 border border-slate-600/50 px-2 py-0.5 text-xs text-slate-300">
              <span className={`w-1.5 h-1.5 rounded-full ${getStageDotColor(deal.stage)}`} />
              {deal.stage}
            </span>
          )}
        </div>

        {/* Description */}
        {deal.description && (
          <p className={`text-sm text-slate-400 leading-relaxed ${expanded ? '' : 'line-clamp-2'}`}>
            {deal.description}
          </p>
        )}

        {/* Notable Aspects */}
        {deal.notable_aspects && expanded && (
          <div className="bg-emerald-900/20 border border-emerald-800/30 rounded-lg p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <HiEye className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Notable</span>
            </div>
            <p className="text-sm text-emerald-200/80">{deal.notable_aspects}</p>
          </div>
        )}

        {/* Expand/Collapse */}
        {(deal.description || deal.notable_aspects) && (
          <button
            onClick={onToggle}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-emerald-400 transition-colors mt-1"
          >
            {expanded ? <HiChevronUp className="w-3.5 h-3.5" /> : <HiChevronDown className="w-3.5 h-3.5" />}
            {expanded ? 'Show less' : 'Show more'}
          </button>
        )}
      </CardContent>
    </Card>
  )
}

function FilterChips({ label, options, selected, onSelect }: { label: string; options: string[]; selected: string; onSelect: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider min-w-fit">{label}:</span>
      {options.map((option) => (
        <button
          key={option}
          onClick={() => onSelect(option)}
          className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all duration-200 border ${selected === option ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500/50' : 'bg-slate-800/50 text-slate-400 border-slate-700/50 hover:bg-slate-700/50 hover:text-slate-300'}`}
        >
          {option}
        </button>
      ))}
    </div>
  )
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-6">
      <div className="relative">
        <div className="w-20 h-20 rounded-full border-2 border-emerald-500/20 flex items-center justify-center">
          <GiRadarSweep className="w-10 h-10 text-emerald-400 animate-spin" />
        </div>
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full animate-ping" />
      </div>
      <div className="text-center space-y-2">
        <p className="text-lg font-semibold text-slate-200">Scanning Defence Sector Intelligence...</p>
        <p className="text-sm text-slate-500">Analyzing funding rounds, acquisitions, and market activity</p>
      </div>
      <div className="flex gap-1">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="w-2 h-2 rounded-full bg-emerald-400/60 animate-pulse" style={{ animationDelay: `${i * 150}ms` }} />
        ))}
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-5">
      <div className="w-20 h-20 rounded-full bg-slate-800/60 border border-slate-700/50 flex items-center justify-center">
        <TbDatabaseSearch className="w-10 h-10 text-slate-600" />
      </div>
      <div className="text-center space-y-2 max-w-sm">
        <p className="text-lg font-semibold text-slate-300">No Intelligence Data Yet</p>
        <p className="text-sm text-slate-500">Click "Find Defence Tech Deals" to scan the market for the latest funding rounds, acquisitions, and investment activity in India's defence technology sector.</p>
      </div>
    </div>
  )
}

function NoResultsState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="w-16 h-16 rounded-full bg-slate-800/60 border border-slate-700/50 flex items-center justify-center">
        <HiExclamationTriangle className="w-8 h-8 text-amber-500/60" />
      </div>
      <div className="text-center space-y-1">
        <p className="text-base font-semibold text-slate-300">No Deals Match Filters</p>
        <p className="text-sm text-slate-500">Try adjusting or resetting your filters to see results.</p>
      </div>
    </div>
  )
}

// ---- Error Boundary ----
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-slate-400 mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-emerald-600 text-white rounded-md text-sm hover:bg-emerald-500 transition-colors">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ---- Main Page ----
export default function Page() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<AgentResponse | null>(null)
  const [customQuery, setCustomQuery] = useState('')
  const [sectorFilter, setSectorFilter] = useState('All')
  const [dealTypeFilter, setDealTypeFilter] = useState('All')
  const [stageFilter, setStageFilter] = useState('All')
  const [expandedCards, setExpandedCards] = useState<Record<number, boolean>>({})
  const [sampleMode, setSampleMode] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const handleSearch = useCallback(async () => {
    setLoading(true)
    setError(null)
    setData(null)
    setExpandedCards({})
    setActiveAgentId(AGENT_ID)

    try {
      const query = customQuery.trim() || DEFAULT_QUERY
      const result = await callAIAgent(query, AGENT_ID)

      if (result.success) {
        const agentData = result?.response?.result
        setData({
          summary: agentData?.summary ?? '',
          deals: Array.isArray(agentData?.deals) ? agentData.deals : [],
          total_deals_found: agentData?.total_deals_found ?? 0,
          market_insights: agentData?.market_insights ?? ''
        })
      } else {
        setError(result?.error ?? result?.response?.message ?? 'Failed to fetch defence tech deals. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [customQuery])

  const toggleCardExpansion = useCallback((index: number) => {
    setExpandedCards(prev => ({ ...prev, [index]: !prev[index] }))
  }, [])

  const activeData = sampleMode ? SAMPLE_DATA : data

  const deals = useMemo(() => {
    const allDeals = Array.isArray(activeData?.deals) ? activeData.deals : []
    return allDeals.filter((deal) =>
      matchesFilter(deal?.sector, sectorFilter) &&
      matchesFilter(deal?.deal_type, dealTypeFilter) &&
      matchesFilter(deal?.stage, stageFilter)
    )
  }, [activeData, sectorFilter, dealTypeFilter, stageFilter])

  const totalDealsCount = Array.isArray(activeData?.deals) ? activeData.deals.length : 0
  const filteredCount = deals.length

  const resetFilters = useCallback(() => {
    setSectorFilter('All')
    setDealTypeFilter('All')
    setStageFilter('All')
  }, [])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
        {/* Header */}
        <header className="border-b border-slate-800/60 bg-slate-950/80 backdrop-blur-lg sticky top-0 z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center">
                  <HiShieldCheck className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-100 tracking-tight">Defence Tech Deals - India</h1>
                  <p className="text-xs text-slate-500">Real-time fundraising intelligence for India's defence technology sector</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-slate-500 cursor-pointer">Sample Data</Label>
                <Switch
                  id="sample-toggle"
                  checked={sampleMode}
                  onCheckedChange={(checked) => {
                    setSampleMode(checked)
                    if (checked) {
                      setError(null)
                    }
                  }}
                  className="data-[state=checked]:bg-emerald-600"
                />
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* Search Bar */}
          <Card className="bg-slate-900/60 border-slate-800/50">
            <CardContent className="pt-6 pb-5 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <HiMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <Input
                    placeholder="Custom query (e.g., 'drone startups funding 2024', 'cybersecurity defence deals')..."
                    value={customQuery}
                    onChange={(e) => setCustomQuery(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !loading) handleSearch() }}
                    className="pl-10 bg-slate-800/60 border-slate-700/50 text-slate-200 placeholder:text-slate-600 focus-visible:ring-emerald-500/50"
                    disabled={loading}
                  />
                </div>
                <Button
                  onClick={handleSearch}
                  disabled={loading}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white border-0 gap-2 px-6 shrink-0"
                >
                  {loading ? (
                    <>
                      <HiArrowPath className="w-4 h-4 animate-spin" />
                      Scanning...
                    </>
                  ) : (
                    <>
                      <TbTargetArrow className="w-4 h-4" />
                      Find Defence Tech Deals
                    </>
                  )}
                </Button>
              </div>

              {/* Filters */}
              <div className="space-y-2.5 pt-1">
                <FilterChips label="Sector" options={SECTOR_FILTERS} selected={sectorFilter} onSelect={setSectorFilter} />
                <FilterChips label="Deal Type" options={DEAL_TYPE_FILTERS} selected={dealTypeFilter} onSelect={setDealTypeFilter} />
                <FilterChips label="Stage" options={STAGE_FILTERS} selected={stageFilter} onSelect={setStageFilter} />
              </div>

              {/* Active filter indicator */}
              {(sectorFilter !== 'All' || dealTypeFilter !== 'All' || stageFilter !== 'All') && (
                <div className="flex items-center justify-between pt-1">
                  <p className="text-xs text-slate-500">
                    Showing {filteredCount} of {totalDealsCount} deals
                  </p>
                  <button onClick={resetFilters} className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors">
                    Reset all filters
                  </button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Error State */}
          {error && !sampleMode && (
            <Card className="bg-red-950/30 border-red-800/40">
              <CardContent className="pt-6 pb-5">
                <div className="flex items-start gap-3">
                  <HiExclamationTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-red-300 mb-1">Error Fetching Data</p>
                    <p className="text-sm text-red-400/80">{error}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleSearch} className="bg-transparent border-red-700/50 text-red-300 hover:bg-red-900/30 shrink-0">
                    <HiArrowPath className="w-3.5 h-3.5 mr-1.5" />
                    Retry
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Loading State */}
          {loading && <LoadingState />}

          {/* Empty State (no data and not loading) */}
          {!loading && !error && !activeData && <EmptyState />}

          {/* Data Display */}
          {!loading && activeData && (
            <div className="space-y-6">
              {/* Summary Cards Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Total Deals */}
                <Card className="bg-slate-900/60 border-slate-800/50">
                  <CardContent className="pt-5 pb-5">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center">
                        <TbDatabaseSearch className="w-6 h-6 text-emerald-400" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">Total Deals Found</p>
                        <p className="text-3xl font-bold text-emerald-400">{activeData.total_deals_found ?? totalDealsCount}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Summary */}
                <Card className="bg-slate-900/60 border-slate-800/50 md:col-span-2">
                  <CardContent className="pt-5 pb-5">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-sky-600/20 border border-sky-500/30 flex items-center justify-center shrink-0">
                        <HiGlobeAlt className="w-5 h-5 text-sky-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-500 uppercase tracking-wider font-medium mb-1.5">Market Summary</p>
                        <p className="text-sm text-slate-300 leading-relaxed">{activeData.summary ?? 'No summary available.'}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Market Insights */}
              {activeData.market_insights && (
                <Card className="bg-slate-900/60 border-slate-800/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base font-semibold text-slate-200 flex items-center gap-2">
                      <RiSpyLine className="w-5 h-5 text-amber-400" />
                      Market Intelligence
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="text-slate-300 leading-relaxed">
                      {renderMarkdown(activeData.market_insights)}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Deals Grid */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                    <HiSignal className="w-5 h-5 text-emerald-400" />
                    Active Deals
                    <span className="inline-flex items-center rounded-full bg-emerald-600/20 border border-emerald-500/30 px-2 py-0.5 text-xs font-medium text-emerald-400">{filteredCount}</span>
                  </h2>
                </div>

                {deals.length === 0 ? (
                  <NoResultsState />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {deals.map((deal, index) => (
                      <DealCard
                        key={`${deal.company_name ?? 'deal'}-${index}`}
                        deal={deal}
                        expanded={!!expandedCards[index]}
                        onToggle={() => toggleCardExpansion(index)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Agent Status Footer */}
          <Card className="bg-slate-900/40 border-slate-800/40">
            <CardContent className="py-4 px-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
                    <span className="text-xs font-medium text-slate-400">Defence Tech Deal Finder</span>
                  </div>
                  <span className="text-xs text-slate-600">|</span>
                  <span className="text-xs text-slate-500">Powered by Perplexity Sonar Pro</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs ${activeAgentId ? 'text-emerald-400' : 'text-slate-600'}`}>
                    {activeAgentId ? 'Scanning...' : 'Ready'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </ErrorBoundary>
  )
}
