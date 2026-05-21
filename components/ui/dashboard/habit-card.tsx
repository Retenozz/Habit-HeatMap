"use client";

import { useState, memo } from "react";
import { DialogClose } from "@/components/ui/dialog";
import { format, subDays } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
 DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type HabitCardProps = {
  habit: string;

  completed: Record<string, number>;

  toggleDay: (
    habit: string,
    day: string
  ) => void;

  deleteHabit: () => void;

  editHabit: (
    oldHabit: string,
    newHabit: string
  ) => void;
};

// MOVE OUTSIDE COMPONENT
const days = Array.from(
  { length: 365 },
  (_, i) => {
    const date = subDays(
      new Date(),
      364 - i
    );

    return format(date, "yyyy-MM-dd");
  }
);

function HabitCard({
  habit,
  completed,
  toggleDay,
  deleteHabit,
  editHabit,
}: HabitCardProps) {
  let streak = 0;

  for (
    let i = days.length - 1;
    i >= 0;
    i--
  ) {
    const key = `${habit}-${days[i]}`;

    if (completed[key]) {
      streak++;
    } else {
      break;
    }
  }

  const [isEditing, setIsEditing] =
    useState(false);

  const [editedHabit, setEditedHabit] =
    useState(habit);

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 backdrop-blur-sm p-6">
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          {isEditing ? (
            <div className="flex flex-col gap-[3px]">
              <input
                value={editedHabit}
                onChange={(e) =>
                  setEditedHabit(
                    e.target.value
                  )
                }
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter"
                  ) {
                    editHabit(
                      habit,
                      editedHabit
                    );

                    setIsEditing(
                      false
                    );
                  }
                }}
                className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1 text-xl font-semibold outline-none"
                autoFocus
              />

              <div className="flex gap-[3px]">
                <button
                  onClick={() => {
                    editHabit(
                      habit,
                      editedHabit
                    );

                    setIsEditing(
                      false
                    );
                  }}
                  className="rounded-lg bg-white px-3 py-1 text-xs text-black"
                >
                  Save
                </button>

                <button
                  onClick={() => {
                    setEditedHabit(
                      habit
                    );

                    setIsEditing(
                      false
                    );
                  }}
                  className="rounded-lg border border-zinc-700 px-3 py-1 text-xs"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <h2 className="text-2xl font-semibold">
              {habit}
            </h2>
          )}

          <p className="text-sm text-zinc-500">
            Track your progress
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-sm text-green-400">
            🔥 {streak} days
          </div>

          <button
            onClick={() =>
              setIsEditing(
                !isEditing
              )
            }
            className="rounded-lg px-2 py-1 text-xs text-zinc-500 transition hover:bg-zinc-800 hover:text-white"
          >
            ✏️ Edit
          </button>

          <Dialog>
            <DialogTrigger asChild>
              <button className="rounded-lg px-2 py-1 text-xs text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400">
                Delete
              </button>
            </DialogTrigger>

            <DialogContent className="border-zinc-800 bg-zinc-950 text-white">
              <DialogHeader>
                <DialogTitle>
                  Delete "{habit}"?
                </DialogTitle>

                <DialogDescription className="text-zinc-400">
                  This action
                  cannot be undone.
                </DialogDescription>
              </DialogHeader>

              <DialogFooter>
                <DialogClose asChild>
                  <button className="rounded-lg border border-zinc-800 px-4 py-2 text-sm transition hover:bg-zinc-900">
                    Cancel
                  </button>
                </DialogClose>

                <DialogClose asChild>
                  <button
                    onClick={
                      deleteHabit
                    }
                    className="rounded-lg bg-red-500 px-4 py-2 text-sm text-white transition hover:bg-red-400"
                  >
                    Delete
                  </button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="mb-3 flex justify-between text-xs text-zinc-500">
        <span>
          {format(
            subDays(
              new Date(),
              364
            ),
            "MMM d"
          )}
        </span>

        <span>Today</span>
      </div>

      <div className="mb-3 flex items-center gap-[3px] text-xs text-zinc-500">
        <span>Less</span>

        <div className="flex gap-1">
          <div className="h-3 w-3 rounded bg-zinc-700" />
          <div className="h-3 w-3 rounded bg-green-700" />
          <div className="h-3 w-3 rounded bg-green-600" />
          <div className="h-3 w-3 rounded bg-green-500" />
          <div className="h-3 w-3 rounded bg-green-400" />
        </div>

        <span>More</span>
      </div>

      {/* MONTHS */}
      <div className="overflow-x-auto pb-2 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-700">
        <div className="flex min-w-max pl-1 mb-2">
          {Array.from({
            length: 53,
          }).map((_, weekIndex) => {
            const date =
              subDays(
                new Date(),
                364 -
                  weekIndex * 7
              );

            const showMonth =
              Number(
                format(
                  date,
                  "d"
                )
              ) <= 7;

            return (
              <div
                key={weekIndex}
                className="w-[19px] text-[10px] text-zinc-500"
              >
                {showMonth
                  ? format(
                      date,
                      "MMM"
                    )
                  : ""}
              </div>
            );
          })}
        </div>
      </div>

      {/* HEATMAP */}
      <div className="overflow-x-auto pb-2 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-zinc-700">
        <TooltipProvider>
          <div className="inline-grid grid-flow-col grid-rows-7 gap-[3px]">
            {days.map((day) => {
              const key = `${habit}-${day}`;

              const intensity =
                completed[key] || 0;

              const today =
                format(
                  new Date(),
                  "yyyy-MM-dd"
                );

              const isToday =
                day === today;

              return (
                <Tooltip key={day}>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() =>
                        toggleDay(
                          habit,
                          day
                        )
                      }
                      className={`
                        transform-gpu
                        active:scale-75
                        transition-transform duration-150

                        h-4 w-4 rounded-md
                        border cursor-pointer

                        hover:scale-110
                        hover:ring-2 hover:ring-green-400/40

                        ${
                          isToday
                            ? "border-white"
                            : "border-transparent"
                        }

                        ${
                          intensity ===
                          1
                            ? "bg-green-700"
                            : intensity ===
                              2
                            ? "bg-green-600"
                            : intensity ===
                              3
                            ? "bg-green-500"
                            : intensity ===
                              4
                            ? "bg-green-400 shadow-[0_0_12px_rgba(34,197,94,0.6)]"
                            : "bg-zinc-700 hover:bg-zinc-600"
                        }
                      `}
                    />
                  </TooltipTrigger>

                  <TooltipContent className="border-zinc-800 bg-zinc-900 text-white">
                    <div className="text-xs">
                      <div>
                        {format(
                          new Date(
                            day
                          ),
                          "MMM d, yyyy"
                        )}
                      </div>

                      <div className="text-zinc-400">
                        {intensity > 0
                          ? "Completed"
                          : "No activity"}
                      </div>
                    </div>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </TooltipProvider>
      </div>
    </div>
  );
}

export default memo(HabitCard);