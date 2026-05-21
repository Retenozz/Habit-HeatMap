"use client";
type Habit = {
  id: string;
  name: string;
  color: string;
};

import { useEffect, useState } from "react";
import HabitCard from "@/components/ui/dashboard/habit-card";
import StatsCard from "@/components/ui/dashboard/stats-card";
import { toast } from "sonner";
import AuthButton from "@/components/ui/dashboard/auth-button";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function HomePage() {
  const [habits, setHabits] =
  useState<Habit[]>([]);
  const [completed, setCompleted] =
    useState<Record<string, number>>({});

  const [newHabit, setNewHabit] =
    useState("");
  
  const [user, setUser] = useState<any>(null);

  // LOAD DATA
  useEffect(() => {
  if (!user) return;

  const loadHabits = async () => {
    const { data, error } =
      await supabase
        .from("habits")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", {
          ascending: true,
        });

    if (!error && data) {
      setHabits(data);
    }
  };

  loadHabits();
}, [user]);

const loadEntries = async () => {
  const { data, error } =
    await supabase
      .from("habit_entries")
      .select(`
  completed_date,
  habit_id,
  intensity,
  habits (
    name
  )
`);

  if (error || !data) return;

  const mapped: Record<
    string,
    number
  > = {};

  data.forEach((entry: any) => {
    const key = `${entry.habits.name}-${entry.completed_date}`;

    mapped[key] =
  entry.intensity || 1;
  });

  setCompleted(mapped);
};

loadEntries();



  useEffect(() => {
  supabase.auth.getUser().then(({ data }) => {
    setUser(data.user);
  });

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(
    (_, session) => {
      setUser(session?.user ?? null);
    }
  );

  return () => subscription.unsubscribe();
}, []);

  // TOGGLE DAY
 const toggleDay = async (
  habitName: string,
  day: string
) => {
  const targetHabit = habits.find(
    (habit) =>
      habit.name === habitName
  );

  if (!targetHabit) return;

  const key = `${habitName}-${day}`;

  // current intensity
  const current =
    completed[key] || 0;

  // 0 -> 1 -> 2 -> 3 -> 4 -> 0
  const next =
    current >= 4 ? 0 : current + 1;

  // UI UPDATE FIRST
  setCompleted((prev) => {
    const updated = { ...prev };

    if (next === 0) {
      delete updated[key];
    } else {
      updated[key] = next;
    }

    return updated;
  });

  // DELETE
  if (next === 0) {
    const { error } =
      await supabase
        .from("habit_entries")
        .delete()
        .eq(
          "habit_id",
          targetHabit.id
        )
        .eq(
          "completed_date",
          day
        );

    if (error) {
      toast.error(error.message);
    }

    return;
  }

  // UPSERT
  const { error } =
    await supabase
      .from("habit_entries")
      .upsert({
        habit_id: targetHabit.id,
        completed_date: day,
        intensity: next,
      });

  if (error) {
    toast.error(error.message);
  }
};

  // ADD HABIT
const addHabit = async () => {
  if (!newHabit.trim()) return;

  if (!user) {
    toast.error("Please login first");
    return;
  }

  const { data, error } =
    await supabase
      .from("habits")
      .insert({
        user_id: user.id,
        name: newHabit,
      })
      .select()
      .single();

  if (error) {
    toast.error(error.message);
    return;
  }

  setHabits((prev) => [...prev, data]);

  toast.success("Habit added");

  setNewHabit("");
};

  // DELETE HABIT
  const deleteHabit = async (
    habitToDelete: string
  ) => {
  await supabase
  .from("habits")
  .delete()
  .eq("id", habitToDelete);

setHabits((prev) =>
  prev.filter(
    (habit) =>
      habit.id !== habitToDelete
  )
);
  
   

    setCompleted((prev) => {
      const updated = { ...prev };

      Object.keys(updated).forEach((key) => {
        if (
          key.startsWith(habitToDelete)
        ) {
          delete updated[key];
        }
      });
      

      return updated;
    });
    toast.error("Habit deleted");
  }; 

  const editHabit = async (
  oldHabit: string,
  newHabitName: string
) => {
  if (!newHabitName.trim()) return;

  const targetHabit = habits.find(
    (habit) => habit.name === oldHabit
  );

  if (!targetHabit) return;

  const { error } = await supabase
    .from("habits")
    .update({
      name: newHabitName,
    })
    .eq("id", targetHabit.id);

  if (error) {
    toast.error(error.message);
    return;
  }

  setHabits((prev) =>
    prev.map((habit) =>
      habit.id === targetHabit.id
        ? {
            ...habit,
            name: newHabitName,
          }
        : habit
    )
  );

  setCompleted((prev) => {
    const updated: Record<
      string,
      number
    > = {};

    Object.entries(prev).forEach(
      ([key, value]) => {
        if (
          key.startsWith(oldHabit)
        ) {
          const newKey =
            key.replace(
              oldHabit,
              newHabitName
            );

          updated[newKey] = value;
        } else {
          updated[key] = value;
        }
      }
    );

    return updated;
  });

  toast.success("Habit updated");
};

  const totalCheckIns =
  Object.values(completed).reduce(
    (sum, value) => sum + value,
    0
  );

const completedDays =
  Object.keys(completed).length;

const completionRate =
  habits.length === 0
    ? 0
    : Math.round(
        (completedDays /
          (habits.length * 35)) *
          100
      );

const consistencyScore =
  Math.min(
    100,
    totalCheckIns * 2
  );

  return (
    <main className="min-h-screen bg-gradient-to-b from-black to-zinc-950 text-white px-4 py-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-12">
  <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

    {/* LEFT */}
    <div>
      <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
        Habit Heatmap
      </h1>

      <p className="mt-3 text-zinc-400 text-lg">
        Stay consistent every day.
      </p>
    </div>

    {/* RIGHT */}
    <div className="flex flex-col gap-4 w-full lg:w-auto">

      {/* AUTH */}
      <div className="flex items-center justify-end gap-3">
        {!user ? (
          <AuthButton />
        ) : (
          <>
            <div className="text-sm text-zinc-500">
              {user.email}
            </div>

            <button
              onClick={() =>
                supabase.auth.signOut()
              }
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm hover:bg-zinc-800 transition"
            >
              Logout <Link
  href="/analytics"
  className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm hover:bg-zinc-800 transition"
>
  Analytics
</Link>
            </button>
            
          </>
        )}
      </div>

      {/* ADD HABIT */}
      <div className="flex gap-3">
        <input
          value={newHabit}
          onChange={(e) =>
            setNewHabit(e.target.value)
          }
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              addHabit();
            }
          }}
          placeholder="New habit..."
          className="flex-1 rounded-2xl border border-zinc-800 bg-zinc-900 px-5 py-3 text-sm outline-none focus:border-zinc-600"
        />

        <button
          onClick={addHabit}
          className="rounded-2xl bg-white text-black px-5 py-3 text-sm font-medium hover:bg-zinc-200 transition whitespace-nowrap"
        >
          + Add Habit
        </button>
      </div>
    </div>
  </div>
</div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
  <StatsCard
    label="Total Check-ins"
    value={String(totalCheckIns)}
  />

  <StatsCard
    label="Completion Rate"
    value={`${completionRate}%`}
  />

  <StatsCard
    label="Consistency Score"
    value={`${consistencyScore}`}
  />

  <StatsCard
    label="Habits"
    value={String(habits.length)}
  />
</div>
     <div className="space-y-6">
  {habits.length === 0 ? (
    <div className="rounded-2xl border border-dashed border-zinc-800 p-12 text-center">
      <h2 className="text-2xl font-semibold mb-2">
        No habits yet
      </h2>

      <p className="text-zinc-500">
        Add your first habit to begin tracking.
      </p>
    </div>
  ) : (
    habits.map((habit) => (
      <HabitCard
       key={habit.id}
      habit={habit.name}
        completed={completed}
        toggleDay={toggleDay}
        deleteHabit={() =>
  deleteHabit(habit.id)
}
        editHabit={editHabit}
      />
    ))
  )}
</div>

      </div>
    </main>
  );
}