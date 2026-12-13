import { db } from '../db/db'
import type { InventoryItem } from '../db/types'

export async function isOwned(itemId: string): Promise<boolean> {
  const item = await db.inventory.get(itemId)
  return item?.owned ?? false
}

export async function grantItem(
  itemId: string,
  kind: InventoryItem['kind'],
  source: InventoryItem['source']
): Promise<void> {
  const existing = await db.inventory.get(itemId)
  if (existing?.owned) return
  await db.inventory.put({
    id: itemId,
    kind,
    owned: true,
    acquiredAt: Date.now(),
    source
  })
}
