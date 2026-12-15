'use client'

import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { membershipSchema, type MembershipFormData } from '@/lib/validation'
import { MunicipalitySelect } from './MunicipalitySelect'
import { PhoneInput } from './PhoneInput'
import { submitMembership } from '@/app/(frontend)/membership/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert } from '@/components/ui/alert'
import { DatePicker } from '@/components/ui/date-picker'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'

function getMaxDobDate() {
  const d = new Date()
  d.setFullYear(d.getFullYear() - 18)
  return d
}

export function MembershipForm() {
  const t = useTranslations('membershipForm')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const maxDob = getMaxDobDate()

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<MembershipFormData>({
    resolver: zodResolver(membershipSchema),
  })

  async function onSubmit(data: MembershipFormData) {
    setStatus('submitting')
    const result = await submitMembership(data)
    setStatus(result.success ? 'success' : 'error')
  }

  if (status === 'success') {
    return (
      <Alert variant="success" className="text-center">
        {t('success')}
      </Alert>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="public-form space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="firstName" label={t('firstName')} error={errors.firstName && t('requiredField')}>
          <Input
            {...register('firstName')}
            id="firstName"
            type="text"
            autoComplete="given-name"
            aria-invalid={!!errors.firstName}
            aria-describedby={errors.firstName && 'firstName-error'}
            className={cn(errors.firstName && 'border-destructive')}
          />
        </Field>
        <Field id="lastName" label={t('lastName')} error={errors.lastName && t('requiredField')}>
          <Input
            {...register('lastName')}
            id="lastName"
            type="text"
            autoComplete="family-name"
            aria-invalid={!!errors.lastName}
            aria-describedby={errors.lastName && 'lastName-error'}
            className={cn(errors.lastName && 'border-destructive')}
          />
        </Field>
      </div>

      <Field id="email" label={t('email')} error={errors.email && t('invalidEmail')}>
        <Input
          {...register('email')}
          id="email"
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email && 'email-error'}
          className={cn(errors.email && 'border-destructive')}
        />
      </Field>

      <Field id="phone" label={t('phone')} error={errors.phone && t('invalidPhone')}>
        <PhoneInput control={control} id="phone" name="phone" error={!!errors.phone} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id="municipality"
          label={t('municipality')}
          error={errors.municipality && t('selectMunicipality')}
        >
          <Controller
            control={control}
            name="municipality"
            render={({ field }) => (
              <MunicipalitySelect
                id={field.name}
                name={field.name}
                value={field.value ?? ''}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={errors.municipality?.message}
              />
            )}
          />
        </Field>

        <Field
          id="dateOfBirth"
          label={t('dateOfBirth')}
          error={errors.dateOfBirth && t('mustBe18')}
        >
          <Controller
            control={control}
            name="dateOfBirth"
            render={({ field }) => (
              <DatePicker
                id={field.name}
                error={!!errors.dateOfBirth}
                ref={field.ref}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                maxDate={maxDob}
              />
            )}
          />
        </Field>
      </div>

      <div>
        <Controller
          control={control}
          name="privacyConsent"
          defaultValue={false}
          render={({ field }) => (
            <div className="flex min-h-11 items-center gap-2.5">
              <Checkbox
                id="privacyConsent"
                checked={field.value}
                onCheckedChange={field.onChange}
                aria-invalid={!!errors.privacyConsent}
                aria-describedby={errors.privacyConsent && 'privacyConsent-error'}
                className={cn('size-5', errors.privacyConsent && 'border-destructive')}
              />
              <label htmlFor="privacyConsent" className="cursor-pointer py-3 text-sm">
                {t.rich('privacyConsent', {
                  link: (chunks) => (
                    <a
                      href="/privacy"
                      target="_blank"
                      rel="noopener"
                      className="underline underline-offset-3 hover:text-brand"
                    >
                      {chunks}
                    </a>
                  ),
                })}
              </label>
            </div>
          )}
        />
        {errors.privacyConsent && (
          <p id="privacyConsent-error" className="mt-1 text-sm text-destructive">
            {t('mustAcceptPrivacy')}
          </p>
        )}
      </div>

      {status === 'error' && <Alert variant="destructive">{t('error')}</Alert>}

      <Button type="submit" disabled={status === 'submitting'} size="lg" className="w-full">
        {status === 'submitting' ? t('submitting') : t('submit')}
      </Button>
    </form>
  )
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: keyof MembershipFormData
  label: string
  error?: string | false
  children: React.ReactNode
}) {
  return (
    <div className="min-w-0">
      <Label htmlFor={id} className="mb-1.5">
        {label}
      </Label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
