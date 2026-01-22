import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { sql } from "@/lib/db"
import { DashboardHeader } from "@/components/dashboard/header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ClientStepsManager } from "@/components/admin/client-steps-manager"

export const dynamic = 'force-dynamic'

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

async function getClients() {
  return sql`SELECT id, name, slug, plan, logo_url, whatsapp_link, drive_link FROM clients ORDER BY name ASC`
}

async function getAllProgress() {
  try {
    const result = await sql`
      SELECT client_id, step_id, status, completed_at, updated_at
      FROM client_step_progress
      ORDER BY client_id, step_id
    `
    return result
  } catch {
    return []
  }
}

export default async function AdminMapaPage() {
  const session = await getSession()

  if (!session || session.role !== "ADMIN") {
    redirect("/login")
  }

  const [clients, progress] = await Promise.all([
    getClients(),
    getAllProgress(),
  ])

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <DashboardHeader
        title="Mapa da Operação"
        subtitle="Gerencie o status das etapas de cada cliente"
      />

      <Card className="bg-[#0D0D12] border-purple-500/20">
        <CardHeader>
          <CardTitle className="text-[#F5F5F7]">Gerenciar Etapas dos Clientes</CardTitle>
          <CardDescription className="text-[rgba(245,245,247,0.52)]">
            Clique no status de cada etapa para alterar. As mudanças são salvas automaticamente e refletem em tempo real no dashboard do cliente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ClientStepsManager 
            clients={clients as any} 
            allSteps={ALL_STEPS} 
            initialProgress={progress as any}
          />
        </CardContent>
      </Card>
    </div>
  )
}
