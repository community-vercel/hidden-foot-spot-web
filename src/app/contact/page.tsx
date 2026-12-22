'use client';

import { useState } from 'react';
import { Mail, MessageSquare, Send } from 'lucide-react';
import { Button, Input, Textarea } from '@/components/ui';

const CONTACT_EMAIL = 'info@hiddenfoodspots.com';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in your name, email and message.');
      return;
    }
    setError(null);
    const mailSubject = subject.trim() || `Contact from ${name.trim()}`;
    const body = `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      mailSubject,
    )}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <div>
      <section className="border-b border-line bg-white">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-coral">Contact us</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight text-ink sm:text-4xl">
            How can we help?
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
            Questions about a booking, your account, or listing your restaurant? Send us a message
            and we will get back to you.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-4xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1fr_1.2fr] lg:px-8">
        <div>
          <h2 className="text-lg font-semibold text-ink">Email us</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            You can also email us directly. We usually reply within 1 to 2 working days.
          </p>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-3 text-sm font-medium text-ink transition hover:bg-sand"
          >
            <Mail className="h-4 w-4 text-coral" /> {CONTACT_EMAIL}
          </a>

          <div className="mt-8 space-y-4">
            {[
              {
                title: 'Booking help',
                body: 'Need to change or cancel a table or event ticket? Send us the booking details and the restaurant name.',
              },
              {
                title: 'Restaurant owners',
                body: 'Want to add your restaurant to Hidden Food Spots? Tell us about your place and we will contact you.',
              },
              {
                title: 'Report a problem',
                body: 'Found wrong opening hours, an old menu or a photo that is not right? Let us know so we can fix it.',
              },
            ].map((item) => (
              <div key={item.title} className="flex gap-3">
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                <div>
                  <p className="text-sm font-semibold text-ink">{item.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={submit}
          className="grid gap-4 rounded-2xl border border-line bg-white p-6"
        >
          <h2 className="text-lg font-semibold text-ink">Send a message</h2>
          {error ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {error}
            </p>
          ) : null}
          {sent ? (
            <p className="rounded-lg border border-sage/80 bg-sage px-3.5 py-2.5 text-sm text-ink">
              Your email app should open with the message ready to send. If it does not open,
              please email us at {CONTACT_EMAIL}.
            </p>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Your name"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              required
            />
            <Input
              label="Your email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <Input
            label="Subject"
            name="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="What is your message about?"
          />
          <Textarea
            label="Message"
            name="message"
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your message here..."
            required
          />
          <Button type="submit" size="lg" className="justify-self-start">
            <Send className="h-4 w-4" /> Send message
          </Button>
          <p className="text-xs leading-relaxed text-muted">
            This form opens your email app with the message filled in. Nothing is sent until you
            press send in your email app.
          </p>
        </form>
      </section>
    </div>
  );
}
