import { auth } from '@/lib/auth'
import { joinGroup, getGroupById } from '@/app/actions/groups'
import { redirect } from 'next/navigation'
import { CalendarDays } from 'lucide-react'
import { signIn } from '@/lib/auth'

export default async function JoinPage({
  params,
}: {
  params: Promise<{ groupId: string }>
}) {
  const { groupId } = await params
  const session = await auth()

  // If not logged in, show sign-in page
  if (!session) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="mx-auto max-w-md px-6 text-center">
          <div className="mb-8 flex justify-center">
            <div className="rounded-full bg-gradient-to-br from-blue-500 to-purple-600 p-4">
              <CalendarDays className="h-12 w-12 text-white" />
            </div>
          </div>

          <h1 className="mb-4 text-4xl font-bold tracking-tight text-gray-900">
            Join Group
          </h1>

          <p className="mb-8 text-lg text-gray-600">
            Sign in with Google to join this group and see when everyone is free
          </p>

          <form
            action={async () => {
              'use server'
              await signIn('google', { redirectTo: `/join/${groupId}` })
            }}
          >
            <button
              type="submit"
              className="rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl"
            >
              Sign in with Google
            </button>
          </form>

          <p className="mt-6 text-sm text-gray-500">
            We only access your calendar to show availability
          </p>
        </div>
      </div>
    )
  }

  // Check if group exists
  const group = await getGroupById(groupId)

  if (!group) {
    // User is logged in but not yet a member, try to join
    try {
      await joinGroup(groupId)
      redirect(`/groups/${groupId}`)
    } catch (error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Group not found</h1>
            <p className="mt-2 text-gray-600">
              This group may have been deleted or the link is invalid
            </p>
          </div>
        </div>
      )
    }
  }

  // User is already a member, redirect to group
  redirect(`/groups/${groupId}`)
}
