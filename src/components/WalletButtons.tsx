import { Apple, Wallet } from 'lucide-react'

interface WalletButtonsProps {
  appleLabel: string
  googleLabel: string
}

/**
 * "Add to Apple/Google Wallet" buttons. Plain links to the wallet API routes —
 * Apple downloads a .pkpass, Google redirects to the save URL. These styled
 * buttons can later be swapped for the official wallet badge images.
 */
export function WalletButtons({ appleLabel, googleLabel }: WalletButtonsProps) {
  return (
    <div className="grid max-w-md gap-3">
      <a
        href="/api/wallet/apple"
        className="flex min-h-12 items-center justify-center gap-2 rounded-md border border-input px-4 py-2.5 text-center text-sm font-medium transition-colors hover:border-primary hover:bg-accent"
      >
        <Apple className="h-5 w-5" />
        {appleLabel}
      </a>
      <a
        href="/api/wallet/google"
        className="flex min-h-12 items-center justify-center gap-2 rounded-md border border-input px-4 py-2.5 text-center text-sm font-medium transition-colors hover:border-primary hover:bg-accent"
      >
        <Wallet className="h-5 w-5" />
        {googleLabel}
      </a>
    </div>
  )
}
