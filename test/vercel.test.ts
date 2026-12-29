import { describe, expect, it } from 'vitest'

import config from '../vercel.json'

const moviePageIndex = config.rewrites.findIndex((rewrite) =>
  rewrite.destination.startsWith('/api/movie-page'),
)
const crawlers = new RegExp(`^${config.rewrites[moviePageIndex].has?.[0].value}$`)

describe('link previews in vercel.json', () => {
  it.each([
    ['WhatsApp', 'WhatsApp/2.23.20.0 A'],
    ['LinkedIn', 'LinkedInBot/1.0 (compatible; Mozilla/5.0; +http://www.linkedin.com)'],
    ['Facebook', 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'],
    ['X', 'Twitterbot/1.0'],
    ['Telegram', 'TelegramBot (like TwitterBot)'],
    ['Discord', 'Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)'],
    ['Slack', 'Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)'],
    ['Teams', 'Mozilla/5.0 (Windows NT 6.1; WOW64) SkypeUriPreview Preview/0.5'],
    ['Bluesky', 'Mozilla/5.0 (compatible; Bluesky Cardyb/1.1; +mailto:support@bsky.app)'],
    ['Google', 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'],
  ])('sends the crawler of %s to the page with the movie tags', (_, userAgent) => {
    expect(userAgent).toMatch(crawlers)
  })

  it.each([
    [
      'Chrome on Windows',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
    ],
    [
      'Safari on an iPhone',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1',
    ],
    ['Firefox', 'Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0'],
    [
      'the Instagram app',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 408.0.0.0.0',
    ],
    [
      'the LinkedIn app',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [LinkedInApp]/9.31',
    ],
    [
      'the Telegram app',
      'Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36 Telegram-Android/12.2.0',
    ],
  ])('gives people on %s the static page, straight from the CDN', (_, userAgent) => {
    expect(userAgent).not.toMatch(crawlers)
  })

  it('ships the built index.html with the function that fills in its tags', () => {
    expect(config.functions['api/movie-page.ts'].includeFiles).toBe('dist/index.html')
  })

  it('checks for crawlers before the rule that sends every route to index.html', () => {
    const everyRouteIndex = config.rewrites.findIndex(
      (rewrite) => rewrite.destination === '/index.html',
    )

    expect(moviePageIndex).toBeGreaterThanOrEqual(0)
    expect(moviePageIndex).toBeLessThan(everyRouteIndex)
  })
})
