import { useMemo, useState } from "react";
import type { FieldDef } from "@/lib/tracer/config";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PROVINCES, citiesForProvince } from "@/lib/tracer/master-data";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  field: FieldDef;
  values: Record<string, unknown>;
  setValue: (code: string, value: unknown) => void;
  error?: string;
}

export function FieldRenderer({ field, values, setValue, error }: Props) {
  const v = values[field.code];

  const inputId = `f-${field.code}`;
  const errorCls = error ? "border-destructive" : "";

  if (field.type === "scale-pair" && field.pair) {
    const a = values[field.pair.aCode];
    const b = values[field.pair.bCode];
    return (
      <div className="rounded-lg border bg-card p-4">
        <div className="text-sm font-medium mb-3">{field.label}</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ScaleRow
            label="A: Dikuasai saat lulus"
            code={field.pair.aCode}
            value={a as number | undefined}
            onChange={(n) => setValue(field.pair!.aCode, n)}
          />
          <ScaleRow
            label="B: Diperlukan dalam pekerjaan"
            code={field.pair.bCode}
            value={b as number | undefined}
            onChange={(n) => setValue(field.pair!.bCode, n)}
          />
        </div>
      </div>
    );
  }

  if (field.type === "checkbox-group" && field.items) {
    return (
      <div className="rounded-lg border bg-card p-4">
        <div className="text-sm font-medium mb-3">{field.label}</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {field.items.map((it) => {
            const checked = values[it.code] === 1;
            return (
              <label
                key={it.code}
                className="flex items-start gap-2 rounded-md p-2 hover:bg-muted/50 cursor-pointer"
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={(c) => setValue(it.code, c ? 1 : 0)}
                />
                <span className="text-sm leading-snug">
                  <span className="text-muted-foreground font-mono text-xs mr-1">{it.code}</span>
                  {it.label}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  if (field.type === "province") {
    return (
      <div className="space-y-1.5">
        <FieldLabel field={field} />
        <ProvincePicker
          value={v as string | undefined}
          onChange={(code) => {
            setValue(field.code, code);
            // reset city when province changes
            setValue("f5a2", undefined);
          }}
          hasError={!!error}
        />
        <FieldError error={error} />
      </div>
    );
  }

  if (field.type === "city") {
    const provinceCode = values["f5a1"] as string | undefined;
    return (
      <div className="space-y-1.5">
        <FieldLabel field={field} />
        <CityPicker
          provinceCode={provinceCode}
          value={v as string | undefined}
          onChange={(code) => setValue(field.code, code)}
          hasError={!!error}
        />
        <FieldError error={error} />
      </div>
    );
  }

  if (field.type === "radio" && field.options) {
    return (
      <div className="space-y-2">
        <FieldLabel field={field} />
        <RadioGroup
          value={v !== undefined && v !== null ? String(v) : ""}
          onValueChange={(val) => setValue(field.code, isNaN(Number(val)) ? val : Number(val))}
          className="grid gap-2"
        >
          {field.options.map((opt) => (
            <label
              key={String(opt.value)}
              className="flex items-center gap-3 rounded-md border bg-card p-3 cursor-pointer hover:border-ring transition-colors"
            >
              <RadioGroupItem value={String(opt.value)} id={`${inputId}-${opt.value}`} />
              <span className="text-sm">{opt.label}</span>
              <span className="ml-auto text-xs text-muted-foreground font-mono">{opt.value}</span>
            </label>
          ))}
        </RadioGroup>
        <FieldError error={error} />
      </div>
    );
  }

  if (field.type === "select" && field.options) {
    return (
      <div className="space-y-1.5">
        <FieldLabel field={field} />
        <Select
          value={v !== undefined && v !== null ? String(v) : ""}
          onValueChange={(val) => setValue(field.code, isNaN(Number(val)) ? val : Number(val))}
        >
          <SelectTrigger className={errorCls}>
            <SelectValue placeholder="Silahkan pilih" />
          </SelectTrigger>
          <SelectContent>
            {field.options.map((opt) => (
              <SelectItem key={String(opt.value)} value={String(opt.value)}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FieldError error={error} />
      </div>
    );
  }

  if (field.type === "date") {
    return (
      <div className="space-y-1.5">
        <FieldLabel field={field} />
        <Input
          id={inputId}
          type="date"
          className={errorCls}
          value={(v as string) || ""}
          onChange={(e) => setValue(field.code, e.target.value)}
        />
        <FieldError error={error} />
      </div>
    );
  }

  // text / email / number / integer
  const inputType =
    field.type === "email" ? "email" : field.type === "integer" || field.type === "number" ? "number" : "text";
  return (
    <div className="space-y-1.5">
      <FieldLabel field={field} />
      <Input
        id={inputId}
        type={inputType}
        className={errorCls}
        value={v === undefined || v === null ? "" : String(v)}
        onChange={(e) => {
          const raw = e.target.value;
          if (field.type === "integer" || field.type === "number") {
            setValue(field.code, raw === "" ? undefined : Number(raw));
          } else {
            setValue(field.code, raw);
          }
        }}
        min={field.min}
        max={field.max}
        placeholder={field.placeholder}
      />
      <FieldError error={error} />
    </div>
  );
}

function FieldLabel({ field }: { field: FieldDef }) {
  return (
    <Label className="text-sm font-medium">
      <span className="font-mono text-xs text-muted-foreground mr-2">{field.code}</span>
      {field.label}
    </Label>
  );
}

function FieldError({ error }: { error?: string }) {
  if (!error) return null;
  return <p className="text-xs text-destructive">{error}</p>;
}

function ScaleRow({
  label,
  code,
  value,
  onChange,
}: {
  label: string;
  code: string;
  value: number | undefined;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <div className="text-xs text-muted-foreground mb-2">
        {label} <span className="font-mono">({code})</span>
      </div>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={cn(
              "h-9 w-9 rounded-md border text-sm font-medium transition-all",
              value === n
                ? "bg-primary text-primary-foreground border-primary shadow-elegant"
                : "bg-background hover:bg-accent",
            )}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
        <span>Sangat Rendah</span>
        <span>Sangat Tinggi</span>
      </div>
    </div>
  );
}

function ProvincePicker({
  value,
  onChange,
  hasError,
}: {
  value: string | undefined;
  onChange: (n: string) => void;
  hasError: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selected = useMemo(() => PROVINCES.find((p) => p.code === value), [value]);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          className={cn("w-full justify-between font-normal", hasError && "border-destructive")}
        >
          {selected ? (
            <span>
              <span className="font-mono text-xs text-muted-foreground mr-2">{selected.code}</span>
              {selected.name}
            </span>
          ) : (
            <span className="text-muted-foreground">Pilih provinsi…</span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command>
          <CommandInput placeholder="Cari provinsi…" />
          <CommandList>
            <CommandEmpty>Tidak ditemukan.</CommandEmpty>
            <CommandGroup>
              {PROVINCES.map((p) => (
                <CommandItem
                  key={p.code}
                  value={`${p.code} ${p.name}`}
                  onSelect={() => {
                    onChange(p.code);
                    setOpen(false);
                  }}
                >
                  <Check className={cn("mr-2 h-4 w-4", value === p.code ? "opacity-100" : "opacity-0")} />
                  <span className="font-mono text-xs text-muted-foreground mr-2">{p.code}</span>
                  {p.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function CityPicker({
  provinceCode,
  value,
  onChange,
  hasError,
}: {
  provinceCode: string | undefined;
  value: string | undefined;
  onChange: (n: string) => void;
  hasError: boolean;
}) {
  const [open, setOpen] = useState(false);
  const cities = useMemo(() => citiesForProvince(provinceCode), [provinceCode]);
  const selected = useMemo(() => cities.find((c) => c.code === value), [cities, value]);
  const disabled = !provinceCode;
  return (
    <Popover open={open} onOpenChange={(o) => !disabled && setOpen(o)}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          disabled={disabled}
          className={cn("w-full justify-between font-normal", hasError && "border-destructive")}
        >
          {selected ? (
            <span>
              <span className="font-mono text-xs text-muted-foreground mr-2">{selected.code}</span>
              {selected.name}
            </span>
          ) : (
            <span className="text-muted-foreground">
              {disabled ? "Pilih provinsi terlebih dahulu" : "Pilih kota/kabupaten…"}
            </span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command>
          <CommandInput placeholder="Cari kota/kabupaten…" />
          <CommandList>
            <CommandEmpty>Tidak ditemukan.</CommandEmpty>
            <CommandGroup>
              {cities.map((c) => (
                <CommandItem
                  key={c.code}
                  value={`${c.code} ${c.name}`}
                  onSelect={() => {
                    onChange(c.code);
                    setOpen(false);
                  }}
                >
                  <Check className={cn("mr-2 h-4 w-4", value === c.code ? "opacity-100" : "opacity-0")} />
                  <span className="font-mono text-xs text-muted-foreground mr-2">{c.code}</span>
                  {c.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
