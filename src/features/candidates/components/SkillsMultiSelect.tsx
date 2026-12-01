import { useState } from "react"
import { CheckIcon, ChevronsUpDownIcon, XIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { SKILLS } from "@/lib/ai/skills"
import { cn } from "@/lib/utils"

/** Searchable multi-select for skills: Command list in a Popover, picks shown as removable chips. */
export function SkillsMultiSelect({
  id,
  value,
  onChange,
  invalid,
}: {
  id?: string
  value: string[]
  onChange: (next: string[]) => void
  invalid?: boolean
}) {
  const [open, setOpen] = useState(false)
  const selected = new Set(value)

  const toggle = (skill: string) =>
    onChange(selected.has(skill) ? value.filter((s) => s !== skill) : [...value, skill])

  return (
    <div className="flex flex-col gap-2">
      <Popover open={open} onOpenChange={setOpen} modal>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-invalid={invalid || undefined}
            className="w-full justify-between font-normal"
          >
            <span className={cn("truncate", !value.length && "text-muted-foreground")}>
              {value.length ? `${value.length} selected` : "Search and pick skills"}
            </span>
            <ChevronsUpDownIcon data-icon="inline-end" className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
          <Command>
            <CommandInput placeholder="Search skills…" />
            <CommandList>
              <CommandEmpty>No skill found.</CommandEmpty>
              <CommandGroup>
                {SKILLS.map((skill) => (
                  <CommandItem key={skill} value={skill} onSelect={() => toggle(skill)}>
                    <CheckIcon className={cn(!selected.has(skill) && "opacity-0")} aria-hidden />
                    {skill}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((skill) => (
            <Badge key={skill} variant="secondary" className="gap-1 pr-1">
              {skill}
              <button
                type="button"
                onClick={() => toggle(skill)}
                className="rounded-full p-0.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                aria-label={`Remove ${skill}`}
              >
                <XIcon className="size-3" aria-hidden />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
