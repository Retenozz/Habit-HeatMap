"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export default function AuthButton() {
  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const signUp = async () => {
    try {
      setLoading(true);

      const { error } =
        await supabase.auth.signUp({
          email,
          password,
        });

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success(
        "Account created"
      );
    } finally {
      setLoading(false);
    }
  };

  const signIn = async () => {
    try {
      setLoading(true);

      const { error } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success(
        "Logged in"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 w-full md:w-auto">
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) =>
          setEmail(e.target.value)
        }
        className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm outline-none"
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) =>
          setPassword(e.target.value)
        }
        className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm outline-none"
      />

      <div className="flex gap-2">
        <button
          onClick={signIn}
          disabled={loading}
          className="flex-1 rounded-xl bg-white px-4 py-2 text-sm font-medium text-black disabled:opacity-50"
        >
          {loading
            ? "Loading..."
            : "Login"}
        </button>

        <button
          onClick={signUp}
          disabled={loading}
          className="flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm disabled:opacity-50"
        >
          Sign Up
        </button>
      </div>
    </div>
  );
}