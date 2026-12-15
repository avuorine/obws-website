'use client'

import { useState, useEffect, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { formatDateTime } from '@/lib/format-date'
import type { SignupRule } from '@/lib/event-deadlines'
import { SCROLL_TO_PAYMENT_KEY } from '@/components/EventPaymentCard'

interface EventRsvpProps {
  eventId: string
  userStatus: string | null
  isLottery: boolean
  lotteryCompleted: boolean
  isFull: boolean
  isDeadlinePassed: boolean
  isRegistrationNotOpenYet: boolean
  registrationOpensAt: string | null
  canCancel: boolean
  guestAllowed: boolean
  guestCount: number
  maxGuestsPerMember: number
  isGuestRegistrationOpen: boolean
  guestRegistrationOpensAt: string | null
  hasOverdueInvoices: boolean
  eventTitle: string
  eventDate: string
  /** Price per person, or null for a free event. */
  price: string | null
  /** The terms that apply: the member's registration's, or 'binding' for a new signup. */
  bindingRule: SignupRule
  cancellationDeadline: string | null
  registerAction: (eventId: string, acceptedTerms: boolean) => Promise<{ success: boolean; error?: string }>
  cancelAction: (eventId: string) => Promise<{ success: boolean; error?: string }>
  addGuestAction: (eventId: string, acceptedTerms: boolean) => Promise<{ success: boolean; error?: string }>
  removeGuestAction: (eventId: string) => Promise<{ success: boolean; error?: string }>
}

function useCountdown(targetIso: string | null) {
  const [remaining, setRemaining] = useState<number | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (!targetIso) return
    const target = new Date(targetIso).getTime()

    function tick() {
      const diff = target - Date.now()
      if (diff <= 0) {
        setRemaining(0)
        router.refresh()
        return
      }
      setRemaining(diff)
    }

    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [targetIso, router])

  return remaining
}

function formatCountdown(ms: number, t: (key: string) => string) {
  const totalSeconds = Math.ceil(ms / 1000)
  const d = Math.floor(totalSeconds / 86400)
  const h = Math.floor((totalSeconds % 86400) / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60

  if (d > 0) {
    return `${d}${t('days')} ${h}${t('hours')} ${m}${t('minutes')} ${s}${t('seconds')}`
  }
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function clearScrollFlag() {
  try {
    sessionStorage.removeItem(SCROLL_TO_PAYMENT_KEY)
  } catch {
    // Storage unavailable; nothing to clear.
  }
}

export function EventRsvp({
  eventId,
  userStatus,
  isLottery,
  lotteryCompleted,
  isFull,
  isDeadlinePassed,
  isRegistrationNotOpenYet,
  registrationOpensAt,
  canCancel,
  guestAllowed,
  guestCount,
  maxGuestsPerMember,
  isGuestRegistrationOpen,
  guestRegistrationOpensAt,
  hasOverdueInvoices,
  eventTitle,
  eventDate,
  price,
  bindingRule,
  cancellationDeadline,
  registerAction,
  cancelAction,
  addGuestAction,
  removeGuestAction,
}: EventRsvpProps) {
  const t = useTranslations('events')
  const locale = useLocale()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const [dialog, setDialog] = useState<'register' | 'guest' | null>(null)
  const [accepted, setAccepted] = useState(false)
  const termValues = {
    paid: price ? 'yes' : 'no',
    price: price ?? '',
    deadline: cancellationDeadline ? formatDateTime(cancellationDeadline, locale) : '',
  }
  // Only a rule that makes the signup binding needs an explicit acknowledgement.
  const needsAcceptance = bindingRule !== 'cancelAnytime'
  const countdown = useCountdown(isRegistrationNotOpenYet ? registrationOpensAt : null)
  const guestCountdown = useCountdown(
    guestAllowed && !isGuestRegistrationOpen ? guestRegistrationOpensAt : null,
  )

  function errorMessage(error?: string) {
    if (error === 'overdueInvoices') return t('overdueBlockedShort')
    if (
      error === 'termsNotAccepted' ||
      error === 'registrationClosed' ||
      error === 'cancellationNotAllowed' ||
      error === 'cancellationDeadlinePassed' ||
      error === 'registrationBinding'
    ) {
      return t(error)
    }
    return error ?? 'Something went wrong'
  }

  function openDialog(kind: 'register' | 'guest') {
    setError('')
    setAccepted(false)
    setDialog(kind)
  }

  function handleConfirm() {
    const kind = dialog
    setDialog(null)
    startTransition(async () => {
      const action = kind === 'guest' ? addGuestAction : registerAction
      // Flag first: the refreshed page may render the payment card before
      // this promise resolves.
      if (price) {
        try {
          sessionStorage.setItem(SCROLL_TO_PAYMENT_KEY, '1')
        } catch {
          // Storage unavailable; the card just won't scroll into view.
        }
      }
      const result = await action(eventId, true)
      if (!result.success) {
        setError(errorMessage(result.error))
        clearScrollFlag()
      } else {
        // A waitlist or lottery signup has no card to scroll to; don't let
        // the flag linger until some later visit.
        setTimeout(clearScrollFlag, 5000)
      }
    })
  }

  function handleCancel() {
    setError('')
    startTransition(async () => {
      const result = await cancelAction(eventId)
      if (!result.success) setError(errorMessage(result.error))
    })
  }

  function handleRemoveGuest() {
    setError('')
    startTransition(async () => {
      const result = await removeGuestAction(eventId)
      if (!result.success) setError(errorMessage(result.error))
    })
  }

  const isBlocked = hasOverdueInvoices

  const couldRegister =
    !isRegistrationNotOpenYet &&
    !isDeadlinePassed &&
    !userStatus &&
    (!isFull || isLottery)
  const canRegister = couldRegister && !isBlocked

  const showCancel =
    canCancel &&
    (userStatus === 'registered' || userStatus === 'waitlisted' || userStatus === 'pending')

  const hasActiveRegistration =
    userStatus === 'registered' || userStatus === 'waitlisted'

  const showGuestSection = guestAllowed && hasActiveRegistration

  const couldAddGuest =
    isGuestRegistrationOpen &&
    guestCount < maxGuestsPerMember &&
    !isDeadlinePassed &&
    !(isLottery && !lotteryCompleted) &&
    !(userStatus === 'registered' && isFull)
  const canAddGuest = couldAddGuest && !isBlocked

  const showOverdueNotice = isBlocked && (couldRegister || (showGuestSection && couldAddGuest))

  return (
    <div className="space-y-3">
      {userStatus === 'registered' && (
        <p className="font-medium text-green-700">{t('registered')}</p>
      )}
      {userStatus === 'waitlisted' && (
        <p className="font-medium text-yellow-700">{t('waitlisted')}</p>
      )}
      {isLottery && !lotteryCompleted && (
        <p className="text-sm text-muted-foreground">{t('lotteryPending')}</p>
      )}
      {isLottery && lotteryCompleted && (
        <p className="text-sm text-muted-foreground">{t('lotteryCompleted')}</p>
      )}
      {isRegistrationNotOpenYet && !userStatus && countdown !== null && countdown > 0 && (
        <p className="text-sm font-medium text-muted-foreground">
          {t('registrationOpensIn')} {formatCountdown(countdown, t)}
        </p>
      )}
      {isDeadlinePassed && !userStatus && (
        <p className="text-sm text-muted-foreground">{t('registrationClosed')}</p>
      )}
      {bindingRule !== 'cancelAnytime' &&
        (userStatus === 'registered' || userStatus === 'waitlisted' || userStatus === 'pending') && (
          <p className="text-sm text-muted-foreground">{t(`bindingNote_${bindingRule}`, termValues)}</p>
        )}

      {showOverdueNotice && <Alert variant="warning">{t('overdueBlockedShort')}</Alert>}

      <div className="flex flex-wrap gap-3">
        {canRegister && (
          <Button onClick={() => openDialog('register')} disabled={isPending}>
            {isPending ? t('registering') : t('register')}
          </Button>
        )}

        {showCancel && (
          <Button variant="destructive" onClick={handleCancel} disabled={isPending}>
            {isPending
              ? t('cancelling')
              : bindingRule === 'binding' && userStatus === 'waitlisted'
                ? t('leaveWaitlist')
                : bindingRule === 'binding' && userStatus === 'pending'
                  ? t('leaveLottery')
                  : t('cancel')}
          </Button>
        )}
      </div>

      {showGuestSection && (
        <div className="mt-4 space-y-2 border-t pt-4">
          <p className="text-sm font-medium">
            {t('guests')}: {guestCount} / {maxGuestsPerMember}
          </p>
          {isLottery && !lotteryCompleted && (
            <p className="text-sm text-muted-foreground">{t('guestsAfterLottery')}</p>
          )}
          {!isGuestRegistrationOpen && guestCountdown !== null && guestCountdown > 0 && (
            <p className="text-sm text-muted-foreground">
              {t('guestRegistrationOpensIn')} {formatCountdown(guestCountdown, t)}
            </p>
          )}
          {isGuestRegistrationOpen && userStatus === 'registered' && isFull && guestCount >= maxGuestsPerMember && (
            <p className="text-sm text-muted-foreground">{t('eventFullNoGuests')}</p>
          )}
          {isDeadlinePassed && guestCount < maxGuestsPerMember && (
            <p className="text-sm text-muted-foreground">{t('guestRegistrationClosed')}</p>
          )}
          {isGuestRegistrationOpen && guestCount >= maxGuestsPerMember && !(userStatus === 'registered' && isFull) && (
            <p className="text-sm text-muted-foreground">{t('guestLimitReached')}</p>
          )}
          <div className="flex flex-wrap gap-3">
            {canAddGuest && (
              <Button variant="outline" size="sm" onClick={() => openDialog('guest')} disabled={isPending}>
                {t('addGuest')}
              </Button>
            )}
            {guestCount > 0 && canCancel && (
              <Button variant="outline" size="sm" onClick={handleRemoveGuest} disabled={isPending}>
                {t('removeGuest')}
              </Button>
            )}
          </div>
        </div>
      )}

      {error && <Alert variant="destructive">{error}</Alert>}

      <Dialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto [overflow-wrap:anywhere] [&_button]:min-h-11 [&_button]:whitespace-normal">
          <DialogHeader>
            <DialogTitle className="pr-6 font-serif text-2xl">{dialog === 'guest' ? t('bindingGuestTitle') : t('bindingTitle')}</DialogTitle>
            <DialogDescription>
              {eventTitle} · {formatDateTime(eventDate, locale)}
              {price && <> · {price} € / {t('perPerson')}</>}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            {dialog === 'guest' && <p>{t('bindingGuestIntro', termValues)}</p>}
            {dialog === 'register' && isLottery && !lotteryCompleted && <p>{t('bindingLotteryIntro')}</p>}
            {dialog === 'register' && !isLottery && isFull && <p>{t('bindingWaitlistIntro')}</p>}
            <p className="font-medium">{t(`bindingRule_${bindingRule}`, termValues)}</p>
            {needsAcceptance && (
              <div className="flex items-start gap-2 rounded-lg border border-input p-3">
                <Checkbox
                  id="binding-accept"
                  checked={accepted}
                  onCheckedChange={(v) => setAccepted(v === true)}
                />
                <Label htmlFor="binding-accept" className="leading-snug">{t('bindingAccept')}</Label>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(null)}>
              {t('bindingBack')}
            </Button>
            <Button onClick={handleConfirm} disabled={isPending || (needsAcceptance && !accepted)}>
              {dialog === 'guest' ? t('bindingGuestConfirm') : t('bindingConfirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
