import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import nodemailer from "nodemailer"

test("Nodemailer compiles invitations without contacting SMTP", async () => {
  const transport = nodemailer.createTransport({ streamTransport: true, buffer: true, newline: "unix" })
  const result = await transport.sendMail({
    from: "LifeHub <sender@example.com>",
    to: "recipient@example.com",
    subject: "You are invited to join LifeHub",
    html: '<p><a href="https://example.com/invitations/test">Accept invitation</a></p>',
  })
  assert.deepEqual(result.envelope.to, ["recipient@example.com"])
  assert.match(result.message.toString(), /Subject: You are invited to join LifeHub/)
  assert.match(result.message.toString(), /Content-Type: text\/html/)
})

test("baseline headers block foreign embedding, objects, and foreign form targets", () => {
  const config = readFileSync(new URL("../next.config.ts", import.meta.url), "utf8")
  const csp = config.match(/key: "Content-Security-Policy", value: "([^"]*)"/)?.[1]
  assert.ok(csp, "next.config.ts sets a baseline Content-Security-Policy")
  const directives = csp.split(";").map((d) => d.trim())
  for (const directive of ["object-src 'none'", "base-uri 'self'", "form-action 'self'"]) {
    assert.ok(directives.includes(directive), directive)
  }
  // Only our own pages and the owner's Watchbell console may frame us; no other origin.
  const frameAncestors = directives.filter((d) => d.startsWith("frame-ancestors"))
  assert.deepEqual(frameAncestors, ["frame-ancestors 'self' https://ops.tzm.web.id"])
  // X-Frame-Options can't allow one origin, and DENY would block the Watchbell console.
  assert.doesNotMatch(config, /key:\s*"X-Frame-Options"/i)
  assert.ok(config.includes("Strict-Transport-Security"))
  assert.ok(config.includes('process.env.NODE_ENV === "production"'))
})
