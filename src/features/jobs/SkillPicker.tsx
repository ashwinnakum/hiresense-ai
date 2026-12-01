import { useState } from "react"
import { ChevronsUpDown, X } from "lucide-react"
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

interface SkillPickerProps {
  id: string
  value: string[]
  onChange: (next: string[]) => void
  /** Skills chosen in the other list; hidden here so one skill is never in both. */
  exclude?: string[]
  placeholder: string
  invalid?: boolean
  describedBy?: string
}

/** Multi-select for skills: searchable Command in a Popover + removable chips. */
export function SkillPicker({ id, value, onChange, exclude = [], placeholder, invalid, describedBy }: SkillPickerProps) {
  const [open, setOpen] = useState(false)
  const options = SKILLS.filter((s) => !exclude.includes(s))

  const toggle = (skill: string) =>
    onChange(value.includes(skill) ? value.filter((s) => s !== skill) : [...value, skill])

  return (
    <div className="flex flex-col gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className="w-full justify-between font-normal"
          >
            <span className="truncate text-muted-foreground">
              {value.length ? `${value.length} selected — add more` : placeholder}
            </span>
            <ChevronsUpDown data-icon="inline-end" className="opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-(--radix-popover-trigger-width) min-w-64 p-0" align="start">
          <Command>
            <CommandInput placeholder="Search skills…" />
            <CommandList>
              <CommandEmpty>No skill found.</CommandEmpty>
              <CommandGroup>
                {options.map((skill) => (
                  <CommandItem
                    key={skill}
                    value={skill}
                    data-checked={value.includes(skill)}
                    onSelect={() => toggle(skill)}
                  >
                    {skill}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Selected skills">
          {value.map((skill) => (
            <li key={skill}>
              <Badge variant="secondary" className="gap-1 pr-0.5">
                {skill}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="size-4 rounded-full"
                  aria-label={`Remove ${skill}`}
                  onClick={() => toggle(skill)}
                >
                  <X />
                </Button>
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
