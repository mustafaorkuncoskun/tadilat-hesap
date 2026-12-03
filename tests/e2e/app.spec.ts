import { expect, test, type Page } from '@playwright/test'

const NOTE = 'Salon 25 metrekare boya. Banyo fayans 12 m2. 3 iç kapı değişecek. 1 usta 2 işçi 5 gün. Müşteri beyaz istiyor.'

async function newJob(page: Page, name: string) {
  await page.getByTestId('new-job-name').fill(name)
  await page.getByRole('button', { name: 'Yeni İş' }).click()
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('not → analiz → hesap → teklif akışı', async ({ page }) => {
  await newJob(page, 'Yılmaz – Kadıköy')
  await page.getByTestId('note-draft').fill(NOTE)
  await page.getByRole('button', { name: 'Notu kaydet' }).click()
  await expect(page.getByRole('button', { name: 'Notlar (1)' })).toBeVisible()

  await page.getByRole('button', { name: 'Notları analiz et' }).click()
  const analysis = page.getByTestId('analysis')
  await expect(analysis.getByText('İç cephe boya')).toBeVisible()
  await expect(analysis.getByText('Seramik / fayans')).toBeVisible()
  await expect(analysis.getByText('İç oda kapısı')).toBeVisible()
  await expect(analysis.getByText('1 Usta × 5 gün')).toBeVisible()
  await expect(analysis.getByText('2 Düz işçi × 5 gün')).toBeVisible()
  await expect(analysis.getByText('Müşteri beyaz istiyor')).toBeVisible()
  await expect(page.getByTestId('labor-question')).toBeVisible()
  await expect(page.getByTestId('analysis-preview')).toHaveText('162.402 TL')

  await analysis.getByRole('button', { name: 'Hepsini işe ekle' }).click()
  await expect(page.getByTestId('header-total')).toHaveText('162.402 TL')
  await expect(analysis.getByRole('button', { name: 'İşte var' })).toHaveCount(5)

  await page.getByRole('button', { name: 'Kalemler (3)' }).click()
  await expect(page.getByTestId('qty-ic-boya')).toHaveValue('25')
  await expect(page.getByTestId('qty-seramik')).toHaveValue('12')

  await page.getByRole('button', { name: 'Ekip' }).click()
  await expect(page.getByTestId('people-isci')).toHaveValue('2')
  await expect(page.getByTestId('days-usta')).toHaveValue('5')

  await page.getByRole('button', { name: 'Hesap' }).click()
  await page.getByRole('textbox', { name: 'Müşteri' }).fill('Ayşe Yılmaz')
  const offer = page.getByTestId('offer')
  await expect(offer.getByText('Teklif No: 001')).toBeVisible()
  await expect(offer.getByText(/Ayşe Yılmaz/)).toBeVisible()
  await expect(offer.locator('tbody tr')).toHaveCount(3)
  await expect(page.getByTestId('offer-total')).toHaveText('162.402 TL')
  await expect(page.getByTestId('double-labor')).toHaveCount(0)
})

test('taşeron seçilip ekip de varsa çift işçilik uyarısı çıkar ve tek dokunuşla düzelir', async ({ page }) => {
  await newJob(page, 'Çift sayım')
  await page.getByTestId('note-draft').fill(NOTE)
  await page.getByRole('button', { name: 'Notları analiz et' }).click()
  await page.getByRole('button', { name: 'Taşeron (m² fiyatı)' }).click()
  await expect(page.getByTestId('analysis-preview')).toHaveText('180.126 TL')
  await page.getByRole('button', { name: 'Hepsini işe ekle' }).click()

  await page.getByRole('button', { name: 'Hesap' }).click()
  const warning = page.getByTestId('double-labor')
  await expect(warning).toContainText('İç cephe boya, Seramik / fayans, İç oda kapısı')
  await warning.getByRole('button', { name: 'Hepsini kendi ekibime çevir' }).click()
  await expect(warning).toHaveCount(0)
  await expect(page.getByTestId('offer-total')).toHaveText('162.402 TL')
})

test('miktarı değiştirmek ve kendi ekibim seçmek hesabı günceller', async ({ page }) => {
  await newJob(page, 'Boya işi')
  await page.getByRole('button', { name: 'Kalemler' }).click()
  await page.getByRole('button', { name: 'Kalem ekle' }).click()
  await page.getByPlaceholder('Kalem ara').fill('boya')
  await page.getByRole('button', { name: /İç cephe boya/ }).click()
  await page.getByTestId('qty-ic-boya').fill('100')
  const withUnitLabor = await page.getByTestId('header-total').textContent()

  await page.getByRole('button', { name: 'Kendi ekibim' }).click()
  const withCrew = await page.getByTestId('header-total').textContent()
  expect(withCrew).not.toBe(withUnitLabor)

  await page.getByRole('button', { name: 'Hesap' }).click()
  await page.getByRole('button', { name: 'Bu işin oranlarını değiştir' }).click()
  await page.getByTestId('rate-profit').fill('0')
  await expect(page.getByTestId('breakdown').getByText('Kâr %0')).toBeVisible()
})

test('fiyat listesi değişince yeni iş yeni fiyatla, eski iş eski fiyatla kalır', async ({ page }) => {
  await newJob(page, 'Eski iş')
  await page.getByTestId('note-draft').fill('boya 10 m2')
  await page.getByRole('button', { name: 'Notları analiz et' }).click()
  await page.getByRole('button', { name: 'Hepsini işe ekle' }).click()
  const oldTotal = await page.getByTestId('header-total').textContent()

  await page.getByRole('button', { name: /Fiyat Listesi/ }).click()
  await page.getByRole('button', { name: /İç cephe boya/ }).click()
  await page.getByRole('textbox', { name: 'Malzeme' }).fill('900')

  await page.getByRole('button', { name: /İşler/ }).click()
  await page.getByRole('button', { name: /Eski iş/ }).click()
  await expect(page.getByTestId('header-total')).toHaveText(oldTotal!)

  await page.getByRole('button', { name: 'Geri' }).click()
  await newJob(page, 'Yeni iş')
  await page.getByTestId('note-draft').fill('boya 10 m2')
  await page.getByRole('button', { name: 'Notları analiz et' }).click()
  await page.getByRole('button', { name: 'Hepsini işe ekle' }).click()
  await expect(page.getByTestId('header-total')).not.toHaveText(oldTotal!)
})

test('veriler sayfa yenilenince kalır, iş iki dokunuşla silinir', async ({ page }) => {
  await newJob(page, 'Kalıcı iş')
  await page.getByTestId('note-draft').fill('çelik kapı 1 adet')
  await page.getByRole('button', { name: 'Notu kaydet' }).click()
  await page.reload()
  await page.getByRole('button', { name: /Kalıcı iş/ }).click()
  await expect(page.getByText('çelik kapı 1 adet')).toBeVisible()

  await page.getByRole('button', { name: 'Hesap' }).click()
  await page.getByRole('button', { name: 'İşi sil' }).click()
  await page.getByRole('button', { name: 'Emin misin?' }).click()
  await expect(page.getByText(/Henüz iş yok/)).toBeVisible()
})

test('sesle yazma tanınan metni nota ekler', async ({ page }) => {
  await page.addInitScript(() => {
    class FakeRecognition {
      lang = ''
      continuous = false
      interimResults = false
      onresult: (e: unknown) => void = () => {}
      onend: () => void = () => {}
      onerror: () => void = () => {}
      start() {
        setTimeout(() => {
          this.onresult({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: 'mutfak dolabı dört metre' } }] })
        }, 50)
      }
      stop() { this.onend() }
    }
    const w = window as unknown as Record<string, unknown>
    w.SpeechRecognition = FakeRecognition
    w.webkitSpeechRecognition = FakeRecognition
  })
  await page.goto('/')
  await newJob(page, 'Dikte')
  await page.getByRole('button', { name: 'Sesle yaz' }).click()
  await expect(page.getByTestId('note-draft')).toHaveValue('mutfak dolabı dört metre')
  await page.getByRole('button', { name: 'Notları analiz et' }).click()
  await expect(page.getByTestId('analysis').getByText('Mutfak dolabı', { exact: true })).toBeVisible()
  await expect(page.getByTestId('analysis').getByRole('textbox', { name: 'Miktar' })).toHaveValue('4')
})
