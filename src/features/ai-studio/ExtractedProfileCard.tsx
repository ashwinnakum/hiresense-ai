import { Plus, X } from "lucide-react"
import { useId, useState } from "react"
import { AiBadge } from "@/components/shared/badges"
import { Badge } from "@/components/ui/badge"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import type { ParsedResume } from "@/types"
import { addSkill, type DraftProfile } from "./studio-logic"

interface ExtractedProfileCardProps {
  parsed: ParsedResume
  draft: DraftProfile
  locations: string[]
  onChange: (draft: DraftProfile) => void
}

/** What the parser found, as editable fields. Every edit re-ranks the jobs live. */
export function ExtractedProfileCard({ parsed, draft, locations, onChange }: ExtractedProfileCardProps) {
  const id = useId()
  const [newSkill, setNewSkill] = useState("")
  const set = <K extends keyof DraftProfile>(key: K, value: DraftProfile[K]) => onChange({ ...draft, [key]: value })
  const confidence = Math.round((parsed.foundFields / parsed.totalFields) * 100)
  const notFound = "Not found in the text. Add it by hand."

  const commitSkill = () => {
    if (!newSkill.trim()) return
    set("skills", addSkill(draft.skills, newSkill))
    setNewSkill("")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Extracted profile</CardTitle>
        <CardDescription>Check the fields and fix anything the parser missed. The ranking updates as you type.</CardDescription>
        <CardAction>
          <AiBadge label="Parsed" />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 rounded-lg bg-muted/60 p-3">
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="font-medium">Parser confidence</span>
            <span className="tabular text-muted-foreground">
              {parsed.foundFields} of {parsed.totalFields} fields found
            </span>
          </div>
          <Progress value={confidence} aria-label={`${parsed.foundFields} of ${parsed.totalFields} fields found`} />
        </div>

        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!draft.name.trim() || undefined}>
            <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
            <Input
              id={`${id}-name`}
              value={draft.name}
              onChange={(e) => set("name", e.target.value)}
              aria-invalid={!draft.name.trim() || undefined}
              placeholder="Full name"
            />
            {!parsed.name && <FieldDescription>{notFound}</FieldDescription>}
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
            <Input
              id={`${id}-email`}
              type="email"
              value={draft.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="name@example.com"
            />
            {!parsed.email && <FieldDescription>{notFound}</FieldDescription>}
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-phone`}>Phone</FieldLabel>
            <Input
              id={`${id}-phone`}
              type="tel"
              value={draft.phone}
              onChange={(e) => set("phone", e.target.value)}
              placeholder="+91 98765 43210"
            />
            {!parsed.phone && <FieldDescription>{notFound}</FieldDescription>}
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-exp`}>Experience (years)</FieldLabel>
            <Input
              id={`${id}-exp`}
              type="number"
              inputMode="decimal"
              min={0}
              max={50}
              step={0.5}
              className="tabular"
              value={draft.experience}
              onChange={(e) => set("experience", e.target.value)}
              placeholder="0"
            />
            {parsed.experienceYears === null && <FieldDescription>{notFound}</FieldDescription>}
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-loc`}>Location</FieldLabel>
            <Select value={draft.location} onValueChange={(v) => set("location", v)}>
              <SelectTrigger id={`${id}-loc`} className="w-full">
                <SelectValue placeholder="Choose a city" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {locations.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field orientation="horizontal" className="self-end rounded-lg border px-3 py-2">
            <FieldLabel htmlFor={`${id}-relocate`} className="flex-1 font-normal">
              Open to relocate
            </FieldLabel>
            <Switch
              id={`${id}-relocate`}
              checked={draft.openToRelocate}
              onCheckedChange={(v) => set("openToRelocate", v)}
            />
          </Field>
        </FieldGroup>

        <Field>
          <FieldLabel htmlFor={`${id}-skill`}>
            Skills <span className="tabular font-normal text-muted-foreground">({draft.skills.length})</span>
          </FieldLabel>
          {draft.skills.length > 0 ? (
            <ul className="flex flex-wrap gap-1.5" aria-label="Extracted skills">
              {draft.skills.map((skill) => (
                <li key={skill}>
                  <Badge variant="outline" className="gap-1 pr-1 font-normal">
                    {skill}
                    <button
                      type="button"
                      className="grid size-4 place-items-center rounded-full text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label={`Remove ${skill}`}
                      onClick={() => set("skills", draft.skills.filter((s) => s !== skill))}
                    >
                      <X aria-hidden className="size-3" />
                    </button>
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <FieldDescription>No skills found yet. Add the ones you know.</FieldDescription>
          )}
          <InputGroup className="sm:max-w-sm">
            <InputGroupInput
              id={`${id}-skill`}
              value={newSkill}
              placeholder="Add a skill, e.g. GraphQL"
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  commitSkill()
                }
              }}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton onClick={commitSkill} disabled={!newSkill.trim()} aria-label="Add skill">
                <Plus data-icon="inline-start" />
                Add
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
      </CardContent>
    </Card>
  )
}
