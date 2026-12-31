import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, FileText, Github, Linkedin, Mail, Phone, Send } from 'lucide-react';
import {
  EMAIL_ADDRESS,
  GITHUB_URL,
  LINKEDIN_URL,
  PHONE_NUMBER,
  RESUME_URL,
} from '../config/portfolioConfig';

interface ContactSectionProps {
  publicEmail: string;
}

export function ContactSection({ publicEmail }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const contactEmail = publicEmail || EMAIL_ADDRESS;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);

    // Open user's mail client pre-filled with the inquiry cleanly
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`,
    );
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
  };

  return (
    <section
      id="contact"
      className="relative z-10 bg-[#08080A] max-w-6xl mx-auto px-5 sm:px-8 lg:pl-20 py-20 sm:py-28 border-t border-white/10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5"
        >
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#EA6534]">
            04 · Contact
          </p>
          <h2 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.05]">
            Let&apos;s build smarter decisions together.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#A69F99] leading-relaxed">
            Open to Business Analyst internships, analytics roles, and collaborative data projects. Reach out directly below.
          </p>

          <div className="mt-8 space-y-3 text-sm">
            <a
              href={`mailto:${contactEmail}`}
              className="flex items-center gap-3 text-[#F5F0EB] hover:text-[#EA6534] transition-colors"
            >
              <Mail className="w-4 h-4 text-[#EA6534]" />
              <span>{contactEmail}</span>
            </a>
            <a
              href={`tel:+91${PHONE_NUMBER}`}
              className="flex items-center gap-3 text-[#F5F0EB] hover:text-[#EA6534] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#EA6534]" />
              <span className="font-mono tabular-nums">+91 {PHONE_NUMBER}</span>
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-[#F5F0EB] hover:text-[#EA6534] transition-colors"
            >
              <Linkedin className="w-4 h-4 text-[#EA6534]" />
              <span>linkedin.com/in/kaushikjain2004</span>
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-[#F5F0EB] hover:text-[#EA6534] transition-colors"
            >
              <Github className="w-4 h-4 text-[#EA6534]" />
              <span>github.com/Kaushik-creates</span>
            </a>
            <a
              href={RESUME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 text-[#F5F0EB] hover:text-[#EA6534] transition-colors"
            >
              <FileText className="w-4 h-4 text-[#EA6534]" />
              <span>Download Resume PDF</span>
            </a>
          </div>
        </motion.div>

        {/* Glassmorphic matte charcoal card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-7 relative p-[1px] rounded-2xl overflow-hidden"
        >
          <span aria-hidden="true" className="absolute inset-0 glow-border-trace opacity-45" />
          <div className="relative bg-[#0E0E10]/95 backdrop-blur-xl rounded-[15px] p-6 sm:p-8">
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-10 text-center"
              >
                <CheckCircle2 className="w-12 h-12 text-[#EA6534] mx-auto" />
                <h3 className="mt-4 text-xl font-bold text-white">Message Ready</h3>
                <p className="mt-2 text-sm text-[#A69F99] max-w-sm mx-auto leading-relaxed">
                  Your email app should open with your message addressed to {contactEmail}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="mt-6 px-5 py-2.5 text-xs font-medium text-white border border-white/20 hover:border-[#EA6534] rounded-lg transition-colors cursor-pointer"
                >
                  Send Another Message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="relative">
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder=" "
                      className="peer w-full px-4 pt-6 pb-2 text-sm text-white bg-[#141416] border border-white/10 focus:border-[#EA6534] rounded-xl outline-none transition-colors"
                    />
                    <label
                      htmlFor="contact-name"
                      className="pointer-events-none absolute left-4 top-2 text-[11px] text-[#A69F99] transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-[#EA6534]"
                    >
                      Your Name
                    </label>
                  </div>

                  <div className="relative">
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder=" "
                      className="peer w-full px-4 pt-6 pb-2 text-sm text-white bg-[#141416] border border-white/10 focus:border-[#EA6534] rounded-xl outline-none transition-colors"
                    />
                    <label
                      htmlFor="contact-email"
                      className="pointer-events-none absolute left-4 top-2 text-[11px] text-[#A69F99] transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-[#EA6534]"
                    >
                      Email Address
                    </label>
                  </div>
                </div>

                <div className="relative">
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder=" "
                    className="peer w-full px-4 pt-6 pb-3 text-sm text-white bg-[#141416] border border-white/10 focus:border-[#EA6534] rounded-xl outline-none transition-colors resize-none"
                  />
                  <label
                    htmlFor="contact-message"
                    className="pointer-events-none absolute left-4 top-2 text-[11px] text-[#A69F99] transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-[#EA6534]"
                  >
                    Tell me about the role or project
                  </label>
                </div>

                <motion.button
                  type="submit"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] px-7 py-3 text-sm font-semibold text-white bg-[#E05A2B] hover:bg-[#EA6534] rounded-xl transition-colors cursor-pointer shadow-[0_8px_24px_rgba(224,90,43,0.22)]"
                >
                  <span>Send Message</span>
                  <Send className="w-4 h-4" />
                </motion.button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
