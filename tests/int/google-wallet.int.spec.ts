import { generateKeyPairSync } from 'node:crypto'
import jwt from 'jsonwebtoken'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import sv from '@/i18n/dictionaries/sv.json'
import { getCardData } from '@/lib/membership'
import { signMemberToken } from '@/lib/membership-token'
import { buildSaveUrl, patchGenericObject } from '@/lib/wallet/google'

const request = vi.hoisted(() => vi.fn())
vi.mock('google-auth-library', () => ({
  GoogleAuth: class {
    async getClient() {
      return { request }
    }
  },
}))

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
const issuer = '1234567890123456789'
const account = 'membership-wallet@sample-issuer.iam.example.invalid'
const card = getCardData({
  id: '00000000-0000-4000-8000-000000000001',
  name: 'Alex Exempel',
  memberNumber: 123,
})
const labels = {
  organizationName: 'Österbottens Exempelförening rf.',
  member: sv.membershipCard.member,
  status: sv.membershipCard.status,
  statusValue: sv.membershipCard.statusActive,
}
const logo =
  /^https:\/\/raw\.githubusercontent\.com\/avuorine\/obws-website\/[a-f0-9]{40}\/public\/ows_logo_small\.png$/

beforeAll(() => {
  const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString()
  vi.stubEnv('GOOGLE_WALLET_SA_PRIVATE_KEY', pem.replaceAll('\n', '\\n'))
  vi.stubEnv('GOOGLE_WALLET_SA_EMAIL', account)
  vi.stubEnv('GOOGLE_WALLET_ISSUER_ID', issuer)
  vi.stubEnv('GOOGLE_WALLET_CLASS_SUFFIX', 'members')
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://club.example.invalid/')
  vi.stubEnv('MEMBERSHIP_CARD_SECRET', 'synthetic-qr-test-only')
})

afterAll(() => vi.unstubAllEnvs())

function savedPass(fullName: string, organizationName = labels.organizationName) {
  const token = signMemberToken(card)
  const url = buildSaveUrl({ ...card, fullName }, token, { ...labels, organizationName })
  const prefix = 'https://pay.google.com/gp/v/save/'
  expect(url.startsWith(prefix)).toBe(true)
  expect(url.length).toBeLessThanOrEqual(1800)
  const claims = jwt.verify(url.slice(prefix.length), publicKey, {
    algorithms: ['RS256'],
    issuer: account,
    audience: 'google',
  })
  if (typeof claims === 'string') throw new Error('Expected Google Wallet claims')
  expect(claims.typ).toBe('savetowallet')
  expect(claims.iat).toEqual(expect.any(Number))
  expect(claims.origins).toEqual(['https://club.example.invalid'])
  expect(claims.payload.genericObjects).toHaveLength(1)
  const pass = claims.payload.genericObjects[0]
  expect(pass.id).toBe(`${issuer}.${card.memberId}`)
  expect(pass.classId).toBe(`${issuer}.members`)
  expect(pass.barcode.type).toBe('QR_CODE')
  expect(pass.barcode.value === token).toBe(true)
  return pass
}

describe('Google Wallet membership pass', () => {
  it.each([card.fullName, 'Anna-Lotta Maria Linnea Söderström-Lindberg Exempel'])(
    'signs a branded, verifiable save link for %s',
    (name) => {
      const pass = savedPass(name)
      expect(pass.logo.sourceUri.uri).toMatch(logo)
      expect(pass.state).toBe('ACTIVE')
      expect(pass.header.defaultValue.value).toBe(name)
      expect(pass.cardTitle.defaultValue.value).toBe(labels.organizationName)
    },
  )

  it('keeps both required titles populated for blank names', () => {
    const pass = savedPass('   ', '')
    expect(pass.header.defaultValue.value).toBe(labels.member)
    expect(pass.cardTitle.defaultValue.value).toBe(sv.landing.associationName)
  })

  it('omits the optional logo for an oversized link without truncating the name or QR', () => {
    const name = 'Ö'.repeat(80)
    const pass = savedPass(name)
    expect(pass.logo).toBeUndefined()
    expect(pass.header.defaultValue.value).toBe(name)
  })

  it('uses the same pinned seal and QR when updating a saved pass', async () => {
    const token = signMemberToken(card)
    await patchGenericObject({ ...card, isValid: false, status: 'inactive' }, token, {
      ...labels,
      statusValue: sv.membershipCard.statusInactive,
    })
    expect(request).toHaveBeenCalledTimes(1)
    const [update] = request.mock.calls[0]
    expect(update.method).toBe('PATCH')
    expect(update.url).toBe(
      `https://walletobjects.googleapis.com/walletobjects/v1/genericObject/${issuer}.${card.memberId}`,
    )
    expect(update.data.logo.sourceUri.uri).toMatch(logo)
    expect(update.data.barcode.type).toBe('QR_CODE')
    expect(update.data.barcode.value === token).toBe(true)
    expect(update.data.state).toBe('INACTIVE')
  })
})
