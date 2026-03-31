"use client"

import * as React from "react"
import { GripVertical } from "lucide-react"
import { Group, Panel, Separator } from "react-resizable-panels"
import { cn } from "@/lib/utils"

type GroupProps = React.ComponentProps<typeof Group>

const ResizablePanelGroup = ({
  className,
  ...props
}: GroupProps) => (
  <Group
    className={cn("flex h-full w-full", className)}
    {...props}
  />
)

const ResizablePanel = Panel

type SeparatorProps = React.ComponentProps<typeof Separator>

const ResizableHandle = ({
  withHandle,
  className,
  ...props
}: SeparatorProps & {
  withHandle?: boolean
}) => (
  <Separator
    className={cn(
      "relative flex w-2 items-center justify-center bg-gray-200 hover:bg-blue-200 active:bg-blue-300 transition-colors cursor-col-resize",
      className
    )}
    {...props}
  >
    {withHandle && (
      <div className="pointer-events-none z-10 flex h-8 w-5 items-center justify-center rounded-md border border-gray-300 bg-white shadow-sm">
        <GripVertical className="h-4 w-4 text-gray-400" />
      </div>
    )}
  </Separator>
)

export { ResizablePanelGroup, ResizablePanel, ResizableHandle }
