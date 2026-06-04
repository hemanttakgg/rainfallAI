
import { auth } from "@clerk/nextjs/server"

import Sidebar from "../components/Sidebar"

export default async function DashboardPage() {
  await auth.protect()

  return <Sidebar />
}
