type StatsCardProps = {
  label: string;
  value: string;
};
import { motion } from "framer-motion";

export default function StatsCard({
  label,
  value,
}: StatsCardProps) {
  return (
    <motion.div
  whileHover={{
    y: -4,
    scale: 1.02,
  }}
  transition={{
    duration: 0.2,
  }}
  className="rounded-2xl border border-zinc-800 bg-zinc-900/70 backdrop-blur-sm p-6 transition hover:border-zinc-700"
>
      <p className="text-sm text-zinc-500 mb-2">
        {label}
      </p>

      <h2 className="text-3xl font-bold">
        {value}
      </h2>
    </motion.div>
  );
}