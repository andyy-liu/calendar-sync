import { auth } from '@/lib/auth'
import { getGroupById } from '@/app/actions/groups'
import { redirect } from 'next/navigation'
import { AvailabilityCalendar } from '@/components/AvailabilityCalendar'
import { ArrowLeft, Users, Share2 } from 'lucide-react'
import Link from 'next/link'
import { ShareLink } from '@/components/ShareLink'

export default async function GroupPage({
  params,
}: {
  params: Promise<{ groupId: string }>
}) {
  const { groupId } = await params
  const session = await auth()

  if (!session) {
    redirect('/')
  }

  const group = await getGroupById(groupId)

  if (!group) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="flex items-center gap-2 text-gray-600 transition-colors hover:text-gray-900"
              >
                <ArrowLeft className="h-5 w-5" />
                Back
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">{group.name}</h1>
            </div>
            <ShareLink groupId={groupId} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 rounded-lg bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-gray-700">
            <Users className="h-5 w-5" />
            <span className="font-medium">
              {group.members.length} member{group.members.length !== 1 ? 's' : ''}:
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {group.members.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1"
              >
                {member.user.image && (
                  <img
                    src={member.user.image}
                    alt={member.user.name || ''}
                    className="h-5 w-5 rounded-full"
                  />
                )}
                <span className="text-sm text-gray-700">
                  {member.user.name || member.user.email}
                </span>
              </div>
            ))}
          </div>
        </div>

        <AvailabilityCalendar groupId={groupId} />
      </main>
    </div>
  )
}
