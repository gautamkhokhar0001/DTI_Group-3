"use client"

interface StatusIndicatorProps {
  status: "idle" | "processing" | "detecting" | "completed" | "error"
  label?: string
}

export default function StatusIndicator({ status, label }: StatusIndicatorProps) {
  const statusConfig = {
    idle: {
      color: "bg-gray-400",
      text: "Idle",
      animation: "",
    },
    processing: {
      color: "bg-blue-500",
      text: "Processing",
      animation: "animate-pulse",
    },
    detecting: {
      color: "bg-purple-500",
      text: "Detecting",
      animation: "animate-pulse",
    },
    completed: {
      color: "bg-green-500",
      text: "Completed",
      animation: "",
    },
    error: {
      color: "bg-red-500",
      text: "Error",
      animation: "",
    },
  }

  const config = statusConfig[status]

  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${config.color} ${config.animation}`} />
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {label || config.text}
      </span>
    </div>
  )
}
