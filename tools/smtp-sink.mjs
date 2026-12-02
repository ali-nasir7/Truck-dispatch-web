// Local SMTP sink for testing real email delivery. Saves each message to
// tools/.cache/mail/<n>.json (envelope + parsed headers + text).
// Usage: node tools/smtp-sink.mjs [port=2525]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SMTPServer } from 'smtp-server';
import { simpleParser } from 'mailparser';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'tools/.cache/mail');
fs.mkdirSync(dir, { recursive: true });
const port = Number(process.argv[2] ?? 2525);

const server = new SMTPServer({
  authOptional: true,
  disabledCommands: ['STARTTLS'],
  onData(stream, session, cb) {
    simpleParser(stream)
      .then((mail) => {
        const n = fs.readdirSync(dir).length + 1;
        const out = {
          from: session.envelope.mailFrom?.address,
          to: session.envelope.rcptTo.map((r) => r.address),
          subject: mail.subject,
          replyTo: mail.replyTo?.text,
          text: mail.text,
          hasHtml: Boolean(mail.html),
        };
        fs.writeFileSync(path.join(dir, `${String(n).padStart(3, '0')}.json`), JSON.stringify(out, null, 2));
        console.log(`[smtp-sink] #${n} "${mail.subject}" → ${out.to.join(', ')}`);
        cb();
      })
      .catch(cb);
  },
});
server.listen(port, '127.0.0.1', () => console.log(`[smtp-sink] listening on 127.0.0.1:${port}`));
