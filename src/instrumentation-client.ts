import { initBotId } from 'botid/client/core'

// Vercel BotID: protects the enquiry form's Server Action, which posts to /contact.
// It only runs on Vercel, where its challenge script is served; the server check is skipped elsewhere too.
if (process.env.NEXT_PUBLIC_VERCEL_ENV) {
  initBotId({
    protect: [{ path: '/contact', method: 'POST' }],
  })
}
