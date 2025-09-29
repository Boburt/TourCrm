"use client";

import { Control, FieldPath, FieldValues } from "react-hook-form";
import { useTypedTranslations, formTranslations } from "@/lib/i18n";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

// Base form field props
interface BaseFormFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label?: string;
  description?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

// Translated Input Field
interface TranslatedInputFieldProps<T extends FieldValues> extends BaseFormFieldProps<T> {
  type?: "text" | "email" | "password" | "number" | "tel" | "url";
  translationKey?: string;
  namespace?: 'common' | 'auth' | 'clients' | 'bookings' | 'tours' | 'employees';
}

export function TranslatedInputField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  placeholder,
  required = false,
  disabled = false,
  type = "text",
  translationKey,
  namespace = 'common',
  className,
}: TranslatedInputFieldProps<T>) {
  const t = useTypedTranslations(namespace);
  const commonT = useTypedTranslations('common');

  const displayLabel = label || (translationKey ? t(translationKey as any) : name);
  const displayPlaceholder = placeholder || displayLabel;

  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem className={className}>
          <FormLabel className="text-sm font-semibold">
            {displayLabel}
            {required && <span className="text-red-500 ml-1">*</span>}
          </FormLabel>
          <FormControl>
            <Input
              type={type}
              placeholder={displayPlaceholder}
              disabled={disabled}
              className={cn(
                "h-11",
                fieldState.error && "border-red-500 focus:border-red-500"
              )}
              {...field}
            />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

// Translated Textarea Field
interface TranslatedTextareaFieldProps<T extends FieldValues> extends BaseFormFieldProps<T> {
  rows?: number;
  translationKey?: string;
  namespace?: 'common' | 'auth' | 'clients' | 'bookings' | 'tours' | 'employees';
}

export function TranslatedTextareaField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  placeholder,
  required = false,
  disabled = false,
  rows = 3,
  translationKey,
  namespace = 'common',
  className,
}: TranslatedTextareaFieldProps<T>) {
  const t = useTypedTranslations(namespace);

  const displayLabel = label || (translationKey ? t(translationKey as any) : name);
  const displayPlaceholder = placeholder || displayLabel;

  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem className={className}>
          <FormLabel className="text-sm font-semibold">
            {displayLabel}
            {required && <span className="text-red-500 ml-1">*</span>}
          </FormLabel>
          <FormControl>
            <Textarea
              placeholder={displayPlaceholder}
              disabled={disabled}
              rows={rows}
              className={cn(
                fieldState.error && "border-red-500 focus:border-red-500"
              )}
              {...field}
            />
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

// Translated Select Field
interface TranslatedSelectFieldProps<T extends FieldValues> extends BaseFormFieldProps<T> {
  options: Array<{ value: string; label: string; translationKey?: string }>;
  translationKey?: string;
  namespace?: 'common' | 'auth' | 'clients' | 'bookings' | 'tours' | 'employees';
  emptyMessage?: string;
}

export function TranslatedSelectField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  placeholder,
  required = false,
  disabled = false,
  options,
  translationKey,
  namespace = 'common',
  emptyMessage,
  className,
}: TranslatedSelectFieldProps<T>) {
  const t = useTypedTranslations(namespace);
  const commonT = useTypedTranslations('common');

  const displayLabel = label || (translationKey ? t(translationKey as any) : name);
  const displayPlaceholder = placeholder || `${commonT('filter')} ${displayLabel}`;

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={className}>
          <FormLabel className="text-sm font-semibold">
            {displayLabel}
            {required && <span className="text-red-500 ml-1">*</span>}
          </FormLabel>
          <Select
            onValueChange={field.onChange}
            defaultValue={field.value}
            disabled={disabled}
          >
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder={displayPlaceholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {options.length === 0 ? (
                <div className="py-2 px-4 text-sm text-muted-foreground">
                  {emptyMessage || commonT('loading')}
                </div>
              ) : (
                options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.translationKey ? t(option.translationKey as any) : option.label}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

// Translated Checkbox Field
interface TranslatedCheckboxFieldProps<T extends FieldValues> extends BaseFormFieldProps<T> {
  translationKey?: string;
  namespace?: 'common' | 'auth' | 'clients' | 'bookings' | 'tours' | 'employees';
}

export function TranslatedCheckboxField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  disabled = false,
  translationKey,
  namespace = 'common',
  className,
}: TranslatedCheckboxFieldProps<T>) {
  const t = useTypedTranslations(namespace);

  const displayLabel = label || (translationKey ? t(translationKey as any) : name);

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={cn("flex flex-row items-start space-x-3 space-y-0", className)}>
          <FormControl>
            <Checkbox
              checked={field.value}
              onCheckedChange={field.onChange}
              disabled={disabled}
            />
          </FormControl>
          <div className="space-y-1 leading-none">
            <FormLabel className="text-sm font-medium">
              {displayLabel}
            </FormLabel>
            {description && <FormDescription>{description}</FormDescription>}
          </div>
        </FormItem>
      )}
    />
  );
}

// Translated Date Field
interface TranslatedDateFieldProps<T extends FieldValues> extends BaseFormFieldProps<T> {
  translationKey?: string;
  namespace?: 'common' | 'auth' | 'clients' | 'bookings' | 'tours' | 'employees';
}

export function TranslatedDateField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  required = false,
  disabled = false,
  translationKey,
  namespace = 'common',
  className,
}: TranslatedDateFieldProps<T>) {
  const t = useTypedTranslations(namespace);
  const commonT = useTypedTranslations('common');

  const displayLabel = label || (translationKey ? t(translationKey as any) : name);

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={className}>
          <FormLabel className="text-sm font-semibold">
            {displayLabel}
            {required && <span className="text-red-500 ml-1">*</span>}
          </FormLabel>
          <Popover>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full pl-3 text-left font-normal h-11",
                    !field.value && "text-muted-foreground"
                  )}
                  disabled={disabled}
                >
                  {field.value ? (
                    format(field.value, "PPP")
                  ) : (
                    <span>{commonT('date')}</span>
                  )}
                  <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                </Button>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={field.value}
                onSelect={field.onChange}
                disabled={(date) =>
                  date > new Date() || date < new Date("1900-01-01")
                }
                initialFocus
              />
            </PopoverContent>
          </Popover>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

// Status Badge Component with translations
interface TranslatedStatusBadgeProps {
  status: string;
  namespace?: 'common' | 'employees' | 'clients' | 'bookings';
  variant?: 'default' | 'secondary' | 'destructive' | 'outline';
}

export function TranslatedStatusBadge({
  status,
  namespace = 'common',
  variant = 'outline',
}: TranslatedStatusBadgeProps) {
  const t = useTypedTranslations(namespace);

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'active':
      case 'confirmed':
      case 'completed':
        return 'default';
      case 'inactive':
      case 'cancelled':
      case 'terminated':
        return 'destructive';
      case 'pending':
      case 'on_leave':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const statusText = t(status as any) || status;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        {
          'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300': getStatusVariant(status) === 'default',
          'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300': getStatusVariant(status) === 'destructive',
          'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300': getStatusVariant(status) === 'secondary',
          'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300': getStatusVariant(status) === 'outline',
        }
      )}
    >
      {statusText}
    </span>
  );
}

// Form Action Buttons with translations
interface TranslatedFormActionsProps {
  onSave?: () => void;
  onCancel?: () => void;
  onDelete?: () => void;
  isLoading?: boolean;
  showDelete?: boolean;
  saveText?: string;
  cancelText?: string;
  deleteText?: string;
}

export function TranslatedFormActions({
  onSave,
  onCancel,
  onDelete,
  isLoading = false,
  showDelete = false,
  saveText,
  cancelText,
  deleteText,
}: TranslatedFormActionsProps) {
  const commonT = useTypedTranslations('common');

  return (
    <div className="flex justify-between items-center pt-4 border-t">
      <div>
        {showDelete && onDelete && (
          <Button
            type="button"
            variant="destructive"
            onClick={onDelete}
            disabled={isLoading}
          >
            {deleteText || commonT('delete')}
          </Button>
        )}
      </div>
      <div className="flex gap-2">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelText || commonT('cancel')}
          </Button>
        )}
        {onSave && (
          <Button
            type="submit"
            onClick={onSave}
            disabled={isLoading}
          >
            {isLoading ? commonT('loading') : (saveText || commonT('save'))}
          </Button>
        )}
      </div>
    </div>
  );
}