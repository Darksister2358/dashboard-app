"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export default function HomePage() {
  const supabase = createClientComponentClient();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<"login" | "signup">("login");

  // Check for existing session
  useEffect(() => {
    let mounted = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      if (data?.user) {
        setUser(data.user);
        router.push("/dashboard"); // redirect if already signed in
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      const maybeListener = listener as unknown as { subscription?: { unsubscribe?: () => void } } | undefined;
      maybeListener?.subscription?.unsubscribe?.();
    };
  }, [supabase, router]);

  // Handle login/signup form submit
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) setMessage(error.message);
        else setMessage("Sign-up successful. Check your email for confirmation.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setMessage(error.message);
        else {
          setMessage("Signed in successfully.");
          router.push("/dashboard"); // redirect after successful login
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error) setMessage(err.message);
      else setMessage(String(err));
    } finally {
      setLoading(false);
      setPassword("");
    }
  }

  async function handleSignOut() {
    setLoading(true);
    await supabase.auth.signOut();
    setMessage("Signed out.");
    setLoading(false);
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
      <div className="w-full max-w-md bg-black rounded-xl shadow-md p-8 space-y-6">
        <h1 className="text-2xl font-bold text-center">Dashboard — Auth</h1>

        {user ? (
          <section className="space-y-4">
            <p>
              Signed in as <strong>{user.email ?? user?.user_metadata?.full_name ?? "Unknown"}</strong>
            </p>
            <button
              onClick={handleSignOut}
              disabled={loading}
              className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded disabled:opacity-50"
            >
              {loading ? "Signing out..." : "Sign out"}
            </button>
            {message && <p className="text-sm text-gray-700">{message}</p>}
          </section>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex justify-center gap-4">
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`px-4 py-2 rounded ${
                  mode === "login" ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-700"
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => setMode("signup")}
                className={`px-4 py-2 rounded ${
                  mode === "signup" ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-700"
                }`}
              >
                Sign up
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-gray-700 font-medium">
                Email
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="mt-1 block w-full px-3 py-2 border rounded border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </label>

              <label className="block text-gray-700 font-medium">
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="mt-1 block w-full px-3 py-2 border rounded border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded disabled:opacity-50"
            >
              {loading
                ? mode === "signup"
                  ? "Signing up..."
                  : "Signing in..."
                : mode === "signup"
                ? "Sign up"
                : "Sign in"}
            </button>

            {message && <p className="text-sm text-gray-700">{message}</p>}
          </form>
        )}
      </div>
    </main>
  );
}
