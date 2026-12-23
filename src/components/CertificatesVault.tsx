import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, ExternalLink, FileText, X } from 'lucide-react';
import { CERTIFICATES, type CertificateItem } from '../data/certificates';

function OpenCertEntry({
  cert,
  index,
  onSelect,
}: {
  cert: CertificateItem;
  index: number;
  onSelect: (c: CertificateItem) => void;
}) {
  const indexCode = String(index + 1).padStart(2, '0');

  return (
    <button
      type="button"
      onClick={() => onSelect(cert)}
      className="group flex flex-col border-t border-white/25 bg-transparent pt-6 text-left transition-colors hover:border-[#DC143C]"
    >
      <div className="aspect-[16/11] w-full overflow-hidden border border-white/15 bg-black/40">
        <img
          src={cert.imageSrc}
          alt={`${cert.title} certificate preview`}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between pt-6 [text-shadow:0_2px_14px_rgba(0,0,0,0.95)]">
        <div>
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.14em]">
            <span className="text-white/65">
              {indexCode} · {cert.issuerShort}
            </span>
            <span className="tabular-nums text-white/75">{cert.issueDate}</span>
          </div>
          <h3 className="mt-3 text-xl font-bold text-white transition-colors group-hover:text-[#FF3B5C]">
            {cert.title}
          </h3>
          <p className="mt-1.5 font-mono text-xs text-white/75">{cert.issuer}</p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4 font-mono text-xs uppercase tracking-[0.12em]">
          <span className="text-[#E5E7EB]">Verified Record</span>
          <span className="inline-flex items-center gap-1.5 text-white transition-colors group-hover:text-[#FF3B5C]">
            Inspect
            <ArrowUpRight className="h-3.5 w-3.5 text-[#DC143C]" />
          </span>
        </div>
      </div>
    </button>
  );
}

export function CertificatesVault() {
  const [selected, setSelected] = useState<CertificateItem | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <section
      id="certificates"
      className="relative z-10 border-t border-white/15 bg-transparent py-28 md:py-40"
    >
      <div className="relative z-20 mx-auto max-w-7xl px-6 md:px-10">
        <div className="grid grid-cols-1 items-end gap-8 pb-10 lg:grid-cols-12 [text-shadow:0_2px_18px_rgba(0,0,0,0.95)]">
          <div className="lg:col-span-7">
            <h2 className="text-4xl font-bold leading-[0.98] text-white md:text-6xl">
              Certificates Vault
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#E5E7EB] md:text-base lg:col-span-5">
            Four official credentials rendered directly from original PDF records with live
            verification links to NVIDIA, AWS Credly, and IBM CognitiveClass.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2">
          {CERTIFICATES.map((cert, idx) => (
            <OpenCertEntry
              key={cert.id}
              cert={cert}
              index={idx}
              onSelect={(c) => {
                setSelected(c);
                setSelectedIndex(idx);
              }}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            key="cert-lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          >
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="cert-modal-title"
              className="max-h-[90vh] w-full max-w-5xl overflow-y-auto border border-white/25 bg-[#050507]/95 p-8 md:p-12"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-6">
                <div>
                  <div className="font-mono text-xs uppercase tracking-[0.16em] text-white/60">
                    {String(selectedIndex + 1).padStart(2, '0')} · {selected.issuer} ·{' '}
                    {selected.issueDate}
                  </div>
                  <h3 id="cert-modal-title" className="mt-2 text-2xl font-bold text-white md:text-3xl">
                    {selected.title}
                  </h3>
                  <div className="mt-2 font-mono text-xs text-[#9CA3AF]">
                    Recipient: {selected.recipient} · ID: {selected.credentialId}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close certificate preview"
                  className="border border-white/20 p-2 text-[#D1D5DB] transition-colors hover:border-[#DC143C] hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="overflow-hidden border border-white/15 bg-black lg:col-span-7">
                  <img
                    src={selected.imageSrc}
                    alt={selected.title}
                    className="w-full object-contain"
                  />
                </div>

                <div className="flex flex-col justify-between space-y-6 lg:col-span-5">
                  <div className="divide-y divide-white/10 border-y border-white/10">
                    {selected.highlights.map((h, idx) => (
                      <div key={h} className="flex items-start gap-3 py-3.5 text-sm text-[#E5E7EB]">
                        <span className="font-mono text-xs text-[#DC143C]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-3">
                    <a
                      href={selected.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 bg-[#DC143C] px-5 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#E11D48]"
                    >
                      Verify Online Credential
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>

                    <a
                      href={selected.pdfSrc}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 border border-white/25 px-5 py-3.5 font-mono text-xs uppercase tracking-[0.12em] text-white transition-colors hover:border-[#DC143C]"
                    >
                      Open Original PDF
                      <FileText className="h-3.5 w-3.5 text-[#DC143C]" />
                    </a>

                    {selected.secondaryPdfSrc && (
                      <a
                        href={selected.secondaryPdfSrc}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 border border-white/15 px-5 py-3 font-mono text-xs text-[#D1D5DB] transition-colors hover:border-[#DC143C] hover:text-white"
                      >
                        {selected.secondaryPdfLabel}
                        <FileText className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
