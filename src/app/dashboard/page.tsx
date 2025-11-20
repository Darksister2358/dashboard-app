import { redirect } from "next/navigation";
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";

import Logout from "./logout";
import AnalyticsChart from "./components/AnalyticsChart";
import DataTable from "./components/DataTable";
import ThemeSwitcher from "./components/ThemeSwitcher";

export default async function DashboardPage() {
    const nextCookies = await cookies();
    const supabase = createServerComponentClient({ cookies: () => nextCookies });

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) redirect("/");

    return (
        <div className="min-h-screen bg-gray-100 text-gray-900">

            {/* Navbar */}
            <header className="w-full bg-white shadow px-8 py-4 flex items-center justify-between">
                <h1 className="text-xl font-semibold">📊 Dashboard</h1>

                <div className="flex items-center gap-4">
                    <span className="text-gray-600">Hi, {session.user.email}</span>
                    <Logout />
                </div>
            </header>

            {/* Main content */}
            <main className="p-8 space-y-8 max-w-6xl mx-auto">

                {/* Stat cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white shadow rounded-xl p-6">
                        <h2 className="text-lg font-semibold">Total Data Points</h2>
                        <p className="text-3xl font-bold mt-2">–</p>
                    </div>

                    <div className="bg-white shadow rounded-xl p-6">
                        <h2 className="text-lg font-semibold">Account</h2>
                        <p className="mt-2 text-gray-600">{session.user.email}</p>
                    </div>

                    <div className="bg-white shadow rounded-xl p-6">
                        <h2 className="text-lg font-semibold">Theme</h2>
                        <ThemeSwitcher />
                    </div>
                </div>

                {/* Chart */}
                <div className="bg-white shadow rounded-xl p-6">
                    <h2 className="text-xl font-semibold mb-4">Analytics</h2>
                    <AnalyticsChart />
                </div>

                {/* Table */}
                <div className="bg-white shadow rounded-xl p-6">
                    <h2 className="text-xl font-semibold mb-4">Your Items</h2>
                    <DataTable />
                </div>

            </main>
        </div>
    );
}
