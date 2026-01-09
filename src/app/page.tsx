import { auth, signIn } from "@/lib/auth";
import { redirect } from "next/navigation";
import { CalendarDays } from "lucide-react";

export default async function Home() {
  const session = await auth();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="mx-auto max-w-2xl px-6 text-center">
        <div className="mb-8 flex justify-center">
          <div className="rounded-full bg-gradient-to-br from-blue-500 to-purple-600 p-4">
            <CalendarDays className="h-12 w-12 text-white" />
          </div>
        </div>
        
        <h1 className="mb-4 text-5xl font-bold tracking-tight text-gray-900">
          Group Availability Calendar
        </h1>
        
        <p className="mb-8 text-xl text-gray-600">
          Find times when your whole group is free. Connect your Google Calendar and see everyone's availability in one place.
        </p>

        <div className="mb-8 rounded-xl bg-white p-8 shadow-lg">
          <h2 className="mb-4 text-2xl font-semibold text-gray-800">How it works</h2>
          <div className="space-y-4 text-left">
            <div className="flex items-start gap-3">
              <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">
                1
              </div>
              <p className="text-gray-700">
                <strong>Sign in with Google</strong> and grant calendar access
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-600">
                2
              </div>
              <p className="text-gray-700">
                <strong>Create a group</strong> or join via a shareable link
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pink-100 text-sm font-bold text-pink-600">
                3
              </div>
              <p className="text-gray-700">
                <strong>View availability</strong> for the next 14 days
              </p>
            </div>
          </div>
        </div>

        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/dashboard" });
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
          We only access your calendar to show availability. Event details remain private.
        </p>
      </div>
    </div>
  );
}
