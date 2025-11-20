"use client";

import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export default function Logout() {
    const supabase = createClientComponentClient();
    
    async function handleLogout() {
        await supabase.auth.signOut();
        window.location.href = "/";
    }

    return (
        <button onClick={handleLogout}>
            Logout
        </button>
    );
}