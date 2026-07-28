/**
 * features/problems/ProblemForm.jsx — a single form used for create AND edit.
 *
 * WHY react-hook-form + Zod:
 *   Uncontrolled inputs → far fewer re-renders (fast). Zod resolver → the
 *   SAME schema shape as the backend, which makes validation feel consistent.
 *
 * PATTERN NOTE:
 *   `defaultValues` primes the form when editing an existing problem. On
 *   submit, we hand off to whichever mutation the parent passed in.
 */

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import { Label, Select } from '../../components/ui/Primitives';

const schema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  url: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tagsInput: z.string().optional(),
  notes: z.string().max(5000).optional(),
  language: z.string().max(30).optional(),
  solvedAt: z.string().min(1),
});

export default function ProblemForm({ initial, onSubmit, submitLabel = 'Save', submitting }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: initial?.title || '',
      url: initial?.url || '',
      difficulty: initial?.difficulty || 'easy',
      tagsInput: (initial?.tags || []).join(', '),
      notes: initial?.notes || '',
      language: initial?.language || '',
      solvedAt: (initial?.solvedAt || new Date().toISOString()).slice(0, 10),
    },
  });

  function handle(values) {
    const tags = values.tagsInput
      ? values.tagsInput.split(',').map((t) => t.trim()).filter(Boolean)
      : [];
    onSubmit({
      title: values.title,
      url: values.url || undefined,
      difficulty: values.difficulty,
      tags,
      notes: values.notes || '',
      solvedAt: new Date(values.solvedAt),
    });
  }

  return (
    <form onSubmit={handleSubmit(handle)} className="grid gap-5">
      <Field label="Title" error={errors.title?.message}>
        <Input {...register('title')} placeholder="Two Sum" />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Difficulty" error={errors.difficulty?.message}>
          <Select {...register('difficulty')}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </Select>
        </Field>
        <Field label="Solved on" error={errors.solvedAt?.message}>
          <Input type="date" {...register('solvedAt')} />
        </Field>
      </div>

      <Field label="URL" error={errors.url?.message} hint="Link to the problem (optional).">
        <Input {...register('url')} placeholder="https://leetcode.com/problems/..." />
      </Field>

      <Field label="Language" error={errors.language?.message}>
        <Input {...register('language')} placeholder="e.g. JavaScript, Python, C++" />
      </Field>
      <Field
        label="Tags"
        hint="Comma-separated, up to 10. e.g. array, dp, two-pointers"
        error={errors.tagsInput?.message}
      >
        <Input {...register('tagsInput')} placeholder="array, hash-map" />
      </Field>

      <Field label="Notes" error={errors.notes?.message}>
        <Textarea rows={6} {...register('notes')} placeholder="Approach, gotchas, time/space…" />
      </Field>

      <div className="flex justify-end">
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  );
}

function Field({ label, hint, error, children }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
