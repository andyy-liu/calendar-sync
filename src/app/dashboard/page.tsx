import { auth, signOut } from '@/lib/auth'
import { getUserGroups } from '@/app/actions/groups'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Plus, Users, LogOut } from 'lucide-react'
import { CreateGroupButton } from '@/components/CreateGroupButton'
import { CalendarSettings } from '@/components/CalendarSettings'

export default async function Dashboard() {
  const session = await auth()

  if (!session) {
    redirect('/')
  }

  const groups = await getUserGroups()

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">My Groups</h1>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <img
                  src={session.user?.image || ''}
                  alt={session.user?.name || ''}
                  className="h-8 w-8 rounded-full"
                />
                <span className="text-sm text-gray-700">{session.user?.name}</span>
              </div>
              <form
                action={async () => {
                  'use server'
                  await signOut({ redirectTo: '/' })
                }}
              >
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <CalendarSettings />
        </div>

        <div className="mb-6">
          <CreateGroupButton />
        </div>

        {groups.length === 0 ? (
          <div className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">
              No groups yet
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Create a group to start finding times when everyone is free
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {groups.map((group) => (
              <Link
                key={group.id}
                href={`/groups/${group.id}`}
                className="block rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
              >
                <h3 className="text-lg font-semibold text-gray-900">
                  {group.name}
                </h3>
                <p className="mt-2 text-sm text-gray-600">
                  {group.members.length} member{group.members.length !== 1 ? 's' : ''}
                </p>
                <div className="mt-4 flex items-center gap-2 text-sm text-blue-600">
                  View availability →
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
