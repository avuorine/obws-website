import { redirect } from 'next/navigation'
import { getMember } from '@/lib/auth-server'
import { OverdueBanner } from '@/components/OverdueBanner'
import './members.css'

export default async function MembersLayout({ children }: { children: React.ReactNode }) {
  const member = await getMember()
  if (!member) redirect('/login')

  return (
    <div className="wide-layout flex flex-col gap-6">
      <OverdueBanner userId={member.id} />
      <div className="member-area min-w-0 flex-1">{children}</div>
    </div>
  )
}
