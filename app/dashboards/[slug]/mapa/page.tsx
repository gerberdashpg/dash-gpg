"use client"

import { useParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DashboardHeader } from "@/components/dashboard/header"
import { 
  CheckCircle2, 
  Clock, 
  Lock, 
  Sparkles,
  ArrowUpRight,
  MessageCircle,
  Loader2,
  Circle
} from "lucide-react"
import useSWR from "swr"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const fetcher = (url: string) => fetch(url).then(res => res.json())

// Benefícios exatos por plano - SEM "Conta na Pro Growth"
const ALL_STEPS = [
  // START (8 itens)
  { id: "step_1", title: "Branding completo", plans: ["START", "PRO", "SCALE"] },
  { id: "step_2", title: "Produtos validados", plans: ["START", "PRO", "SCALE"] },
  { id: "step_3", title: "Checkout configurado", plans: ["START", "PRO", "SCALE"] },
  { id: "step_4", title: "Gateway de pagamento configurado", plans: ["START", "PRO", "SCALE"] },
  { id: "step_5", title: "Domínio configurado", plans: ["START", "PRO", "SCALE"] },
  { id: "step_6", title: "Fornecedor HyperSKU e DSers configurados e integrados", plans: ["START", "PRO", "SCALE"] },
  { id: "step_7", title: "Estrutura entregue (100%)", plans: ["START", "PRO", "SCALE"] },
  { id: "step_8", title: "Loja pronta para vender", plans: ["START", "PRO", "SCALE"] },
  // PRO adiciona (1 item)
  { id: "step_9", title: "Mockup de loja física", plans: ["PRO", "SCALE"] },
  // SCALE adiciona (6 itens)
  { id: "step_10", title: "Tema Growth Lançamento 2026", plans: ["SCALE"] },
  { id: "step_11", title: "Teaser personalizado de marca", plans: ["SCALE"] },
  { id: "step_12", title: "Instagram e Facebook estruturados", plans: ["SCALE"] },
  { id: "step_13", title: "Pixel Meta ADS configurado", plans: ["SCALE"] },
  { id: "step_14", title: "Criativos profissionais para tráfego", plans: ["SCALE"] },
  { id: "step_15", title: "Gestão de tráfego pago orientada à conversão", plans: ["SCALE"] },
]

// Itens bloqueados para SCALE (aparecem com cadeado para todos)
const LOCKED_FOR_ALL = [
  { id: "locked_1", title: "Mentoria Estratégica 1:1", requiredPlan: "SCALE VÉRTEBRA+ GLOBAL" },
  { id: "locked_2", title: "Google Ads (Search, Performance Max & Shopping)", requiredPlan: "SCALE VÉRTEBRA+ GLOBAL" },
  { id: "locked_3", title: "TikTok Ads", requiredPlan: "SCALE VÉRTEBRA+ GLOBAL" },
  { id: "locked_4", title: "Criativos UGC & Branding Ads", requiredPlan: "SCALE VÉRTEBRA+ GLOBAL" },
]

const planNames: Record<string, string> = {
  START: "Start PRO GROWTH",
  PRO: "Pro VÉRTEBRA",
  SCALE: "Scale VÉRTEBRA+ GLOBAL (BR)",
}

const planColors = {
  START: { gradient: "from-blue-500 to-cyan-500", badge: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  PRO: { gradient: "from-purple-500 to-pink-500", badge: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
  SCALE: { gradient: "from-amber-500 to-orange-500", badge: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
}

const statusConfig = {
  pending: { label: "Pendente", color: "bg-zinc-500/20 text-zinc-400 border-zinc-500/30", icon: Circle },
  in_progress: { label: "Em Andamento", color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30", icon: Clock },
  completed: { label: "Concluído", color: "bg-green-500/20 text-green-400 border-green-500/30", icon: CheckCircle2 },
}

interface ClientData {
  id: string
  name: string
  slug: string
  plan: string
  whatsapp_link: string | null
  drive_link: string | null
}

interface StepProgress {
  step_id: string
  status: 'pending' | 'in_progress' | 'completed'
  completed_at: string | null
}

function getRequiredPlanMessage(step: typeof ALL_STEPS[0], clientPlan: string) {
  // Determina qual plano é necessário para desbloquear
  if (step.plans.includes("START")) return null // Já disponível
  if (step.plans.includes("PRO") && !step.plans.includes("START")) {
    if (clientPlan === "START") return "Recurso disponível no Pro VÉRTEBRA"
  }
  if (step.plans.includes("SCALE") && !step.plans.includes("PRO")) {
    if (clientPlan !== "SCALE") return "Recurso disponível no Scale VÉRTEBRA+ GLOBAL"
  }
  return null
}

export default function MapaOperacaoPage() {
  const params = useParams()
  const slug = params.slug as string
  
  const { data: clientData, error: clientError } = useSWR<ClientData>(
    `/api/client/info?slug=${slug}`,
    fetcher,
    { refreshInterval: 5000 }
  )
  
  const { data: progressData } = useSWR<StepProgress[]>(
    clientData ? `/api/client/step-progress?client_id=${clientData.id}` : null,
    fetcher,
    { refreshInterval: 3000 }
  )

  if (clientError) {
    return (
      <div className="min-h-screen bg-[#07070A] flex items-center justify-center">
        <p className="text-red-400">Erro ao carregar dados do cliente</p>
      </div>
    )
  }

  if (!clientData) {
    return (
      <div className="min-h-screen bg-[#07070A] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
      </div>
    )
  }

  const clientPlan = (clientData.plan || "START").toUpperCase() as keyof typeof planColors
  const planStyle = planColors[clientPlan] || planColors.START
  const planDisplayName = planNames[clientPlan] || clientPlan
  
  const availableSteps = ALL_STEPS.filter(step => step.plans.includes(clientPlan))
  const lockedSteps = ALL_STEPS.filter(step => !step.plans.includes(clientPlan))
  
  const getStepStatus = (stepId: string): 'pending' | 'in_progress' | 'completed' => {
    const progress = progressData?.find(p => p.step_id === stepId)
    return progress?.status || 'pending'
  }
  
  const completedCount = progressData?.filter(p => p.status === 'completed' && availableSteps.some(s => s.id === p.step_id)).length || 0
  const progressPercent = availableSteps.length > 0 ? Math.round((completedCount / availableSteps.length) * 100) : 0

  const getUpgradePlan = () => {
    if (clientPlan === "START") return "Pro VÉRTEBRA"
    if (clientPlan === "PRO") return "Scale VÉRTEBRA+ GLOBAL"
    return null
  }
  const upgradePlan = getUpgradePlan()
  
  const whatsappLink = clientData.whatsapp_link || "https://wa.me/5511999999999"
  const upgradeMessage = encodeURIComponent(`Olá! Sou cliente ${clientData.name} do plano ${planDisplayName} e gostaria de fazer upgrade para o plano ${upgradePlan}!`)

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-[#07070A]">
        <div className="p-4 md:p-6 lg:p-8">
          <DashboardHeader
            title="Mapa da Operação"
            subtitle="Acompanhe o progresso do seu projeto em tempo real"
          />
        </div>

        <div className="px-4 md:px-6 lg:px-8 pb-8 space-y-6">
          {/* Banner do Plano */}
          <Card className={`bg-gradient-to-r ${planStyle.gradient} border-0 overflow-hidden`}>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
                    <Sparkles className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <p className="text-white/80 text-sm font-medium">Seu Plano Atual</p>
                    <h2 className="text-2xl font-bold text-white">{planDisplayName}</h2>
                  </div>
                </div>
                
                <div className="flex flex-col md:items-end gap-2">
                  <div className="flex items-center gap-3">
                    <span className="text-white/80 text-sm">{completedCount}/{availableSteps.length} etapas</span>
                    <span className="text-white font-bold text-xl">{progressPercent}%</span>
                  </div>
                  <div className="w-48 h-2 bg-white/20 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-white rounded-full transition-all duration-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Etapas Disponíveis */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              Suas Etapas ({availableSteps.length})
            </h3>
            
            <div className="grid gap-2">
              {availableSteps.map((step, index) => {
                const status = getStepStatus(step.id)
                const config = statusConfig[status]
                const StatusIcon = config.icon
                
                return (
                  <div 
                    key={step.id}
                    className={`flex items-center gap-4 p-3 rounded-lg border transition-all ${
                      status === 'completed'
                        ? 'bg-green-500/5 border-green-500/20'
                        : status === 'in_progress'
                          ? 'bg-yellow-500/5 border-yellow-500/20'
                          : 'bg-zinc-900/50 border-zinc-800'
                    }`}
                  >
                    {/* Step Number Circle */}
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      status === 'completed'
                        ? 'bg-green-500 text-white'
                        : status === 'in_progress'
                          ? 'bg-yellow-500 text-black'
                          : 'bg-zinc-700 text-zinc-300'
                    }`}>
                      {status === 'completed' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    
                    {/* Step Title */}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-white truncate">
                        {step.title}
                      </p>
                    </div>

                    {/* Status Badge */}
                    <Badge 
                      variant="outline" 
                      className={`shrink-0 ${config.color}`}
                    >
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {config.label}
                    </Badge>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Etapas Bloqueadas por Plano */}
          {lockedSteps.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Lock className="w-5 h-5 text-zinc-500" />
                Bloqueados ({lockedSteps.length})
              </h3>
              
              <div className="grid gap-2">
                {lockedSteps.map((step) => {
                  const requiredPlan = step.plans[0] === "PRO" ? "Pro VÉRTEBRA" : "Scale VÉRTEBRA+ GLOBAL"
                  
                  return (
                    <Tooltip key={step.id}>
                      <TooltipTrigger asChild>
                        <div className="flex items-center gap-4 p-3 rounded-lg border bg-zinc-900/30 border-zinc-800/50 opacity-50 cursor-pointer hover:opacity-70 transition-all">
                          {/* Step Number Circle - Locked */}
                          <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 bg-zinc-800 text-zinc-500">
                            <Lock className="w-3 h-3" />
                          </div>
                          
                          {/* Step Title */}
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm text-zinc-500 truncate">{step.title}</p>
                          </div>

                          {/* Blocked Badge */}
                          <Badge variant="outline" className="shrink-0 bg-zinc-800/50 text-zinc-500 border-zinc-700 text-xs">
                            Bloqueado
                          </Badge>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="bg-zinc-900 border-zinc-700 text-white">
                        <p>Recurso disponível no {requiredPlan}</p>
                      </TooltipContent>
                    </Tooltip>
                  )
                })}
              </div>
            </div>
          )}

          {/* Recursos Premium Bloqueados para Todos */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              Recursos Premium
            </h3>
            
            <div className="grid gap-2">
              {LOCKED_FOR_ALL.map((item) => (
                <div 
                  key={item.id} 
                  className="flex items-center gap-4 p-3 rounded-lg border bg-zinc-900/30 border-zinc-800/50 hover:border-amber-500/30 transition-all"
                >
                  {/* Step Number Circle - Premium */}
                  <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 bg-amber-500/10">
                    <Lock className="w-3 h-3 text-amber-500/50" />
                  </div>
                  
                  {/* Step Title */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-zinc-500 truncate">{item.title}</p>
                  </div>

                  {/* Premium Badge */}
                  <Badge variant="outline" className="shrink-0 bg-amber-500/10 text-amber-500/70 border-amber-500/30 text-xs">
                    <Lock className="w-3 h-3 mr-1" />
                    Premium
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Botão de Upgrade */}
          {upgradePlan && (
            <Card className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 border-0 shadow-lg shadow-purple-500/25">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h4 className="text-lg font-semibold text-white mb-1">
                      Desbloqueie Todos os Recursos
                    </h4>
                    <p className="text-sm text-white/80">
                      Entre em contato agora mesmo, e desbloqueie todos os recursos para você.
                    </p>
                  </div>
                  <a
                    href={`${whatsappLink}?text=${upgradeMessage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white gap-2">
                      <MessageCircle className="w-4 h-4" />
                      Fazer Upgrade
                      <ArrowUpRight className="w-4 h-4" />
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Botão de Contato */}
          <Card className="bg-[#0D0D12] border-zinc-800">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h4 className="text-lg font-semibold text-white mb-1">Precisa de ajuda?</h4>
                  <p className="text-sm text-zinc-400">
                    Entre em contato conosco pelo WhatsApp
                  </p>
                </div>
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10 gap-2 bg-transparent">
                    <MessageCircle className="w-4 h-4" />
                    Falar no WhatsApp
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </TooltipProvider>
  )
}
