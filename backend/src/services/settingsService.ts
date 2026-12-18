import { Settings } from '../models/Settings.js'

export async function getPlatformSettings() {
  let doc = await Settings.findOne({ key: 'platform' })
  if (!doc) {
    doc = await Settings.create({ key: 'platform' })
  }
  return doc
}
