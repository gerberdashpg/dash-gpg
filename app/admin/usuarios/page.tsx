import { getSession } from "@/lib/auth"
import { sql } from "@/lib/db"
import { redirect } from "next/navigation"
import { DashboardHeader } from "@/components/dashboard/header"
import { UsersTable } from "@/components/admin/users-table"
import { Card } from "@/components/ui/card"

async function getUsers() {
  return sql`
    SELECT 
      u.*,
      c.name as client_name,
      c.slug as client_slug
    FROM users u
    LEFT JOIN clients c ON u.client_id = c.id
    ORDER BY u.created_at DESC
  `
}

async function getClients() {
  return sql`SELECT id, name FROM clients ORDER BY name ASC`
}

export default async function AdminUsersPage() {
  const session = await getSession()

  if (!session || session.role !== "ADMIN") {
    redirect("/login")
  }

  const [users, clients] = await Promise.all([
    getUsers(),
    getClients(),
  ])

  return (
    <div className="min-h-screen">
      <DashboardHeader
        title="Usuários"
        subtitle="Gerencie todos os usuários da plataforma"
      />

      <div className="p-6">
        <Card className="bg-[#0D0D12] border-purple-500/20">
          <UsersTable users={users} clients={clients} />
        </Card>
      </div>
    </div>
  )
}
