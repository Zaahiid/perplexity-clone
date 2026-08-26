'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import ModePicker from '@/components/ModePicker';
import { getConfig, saveConfig, type BackendConfig } from '@/lib/api';
import { useSearch } from '@/lib/search';
import { useTheme } from '@/lib/theme';
import { useToast } from '@/lib/toast';

function Row({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-5 border-b border-line px-[2px] py-4">
      <div className="flex-1">
        <div className="mb-[3px] text-[14px] font-medium">{title}</div>
        <div className="text-[12.5px] leading-[1.6] text-ink-2">{description}</div>
      </div>
      {children}
    </div>
  );
}

function Switch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className={`relative h-[22px] w-10 flex-none cursor-pointer rounded-full border p-0 transition-colors duration-200 ${
        on ? 'border-accent bg-accent' : 'border-line-2 bg-bg-2'
      }`}
    >
      <span
        className={`absolute top-[2px] h-4 w-4 rounded-full shadow-[0_1px_3px_rgba(0,0,0,.25)] transition-[left] duration-200 ease-[cubic-bezier(.2,.7,.2,1)] ${
          on ? 'left-5 bg-bg' : 'left-[2px] bg-surface'
        }`}
      />
    </button>
  );
}

const inputClass =
  'h-[33px] w-[240px] rounded-[2px] border border-line-2 bg-surface px-[11px] font-mono text-[12px] outline-none max-md:w-[150px]';

export default function SettingsScreen() {
  const { theme, toggle } = useTheme();
  const { mode, setMode } = useSearch();
  const { notify } = useToast();

  const [config, setConfig] = useState<BackendConfig | null>(null);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  // Draft values, kept separate so an unsaved edit never looks committed.
  const [provider, setProvider] = useState('');
  const [model, setModel] = useState('');
  const [openAiKey, setOpenAiKey] = useState('');
  const [ollamaUrl, setOllamaUrl] = useState('');

  useEffect(() => {
    let cancelled = false;

    getConfig()
      .then((next) => {
        if (cancelled) return;
        setConfig(next);
        setProvider(next.selectedProvider ?? '');
        setModel(next.selectedChatModel ?? '');
        setOpenAiKey(next.openaiApiKey ?? '');
        setOllamaUrl(next.ollamaApiUrl ?? '');
      })
      .catch(() => {
        if (!cancelled) setLoadError('Could not reach /api/config — is the API server running?');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const models = config?.providers?.[provider] ?? [];

  const save = async () => {
    setSaving(true);
    try {
      await saveConfig({
        selectedProvider: provider,
        selectedChatModel: model,
        openAIApiKey: openAiKey,
        ollamaApiUrl: ollamaUrl,
      });
      notify('Settings saved to the backend');
    } catch {
      notify('Save failed — the API server did not accept it');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="flex-1 animate-fade-in px-12 pb-[90px] pt-[52px] max-md:px-4">
      <div className="mx-auto max-w-[660px]">
        <div className="label-mono mb-3 text-[10.5px] tracking-[0.2em]">Research desk</div>
        <h1 className="mb-[34px] font-serif text-[34px] font-normal leading-[1.06] tracking-[-0.016em]">
          Settings
        </h1>

        <div className="label-mono section-rule pb-[10px]">Appearance</div>
        <Row
          title="Dark mode"
          description="A separate palette, not an inversion — warm blacks, softened accent."
        >
          <Switch on={theme === 'dark'} onToggle={toggle} label="Dark mode" />
        </Row>
        <Row title="Reading width" description="Answers cap at 66 characters per line.">
          <span className="rounded-[2px] border border-line px-[9px] py-[5px] font-mono text-[11px] text-ink-2">
            Comfortable
          </span>
        </Row>

        <div className="label-mono section-rule pb-[10px] pt-[30px]">Research</div>
        <Row
          title="Default focus mode"
          description="Applied to new searches. Every search can override it in the composer."
        >
          <ModePicker mode={mode} onPick={setMode} compact />
        </Row>
        <Row
          title="Citations"
          description="Numbered inline, with hover previews back to the source excerpt."
        >
          <span className="rounded-[2px] border border-accent px-[9px] py-[5px] font-mono text-[11px] text-accent">
            On
          </span>
        </Row>

        <div className="label-mono section-rule pb-[10px] pt-[30px]">Model</div>
        {loadError ? (
          <p className="border-b border-line py-4 text-[13px] leading-[1.7] text-ink-2">
            {loadError}
          </p>
        ) : (
          <>
            <Row title="Provider" description="Which model provider answers your questions.">
              <select
                value={provider}
                onChange={(e) => {
                  setProvider(e.target.value);
                  setModel(config?.providers?.[e.target.value]?.[0] ?? '');
                }}
                aria-label="Provider"
                className={inputClass}
              >
                {Object.keys(config?.providers ?? {}).map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </Row>
            <Row title="Chat model" description="The specific model used for synthesis.">
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                aria-label="Chat model"
                className={inputClass}
              >
                {models.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </Row>
            <Row title="OpenAI API key" description="Stored server-side in config.toml, never here.">
              <input
                type="password"
                value={openAiKey}
                onChange={(e) => setOpenAiKey(e.target.value)}
                placeholder="sk-…"
                aria-label="OpenAI API key"
                className={inputClass}
              />
            </Row>
            <Row title="Ollama endpoint" description="Used when the provider is a local model.">
              <input
                value={ollamaUrl}
                onChange={(e) => setOllamaUrl(e.target.value)}
                placeholder="http://localhost:11434"
                aria-label="Ollama endpoint"
                className={inputClass}
              />
            </Row>
            <div className="flex justify-end py-4">
              <button onClick={save} disabled={saving} className="btn-primary disabled:opacity-50">
                {saving ? 'Saving…' : 'Save settings'}
              </button>
            </div>
          </>
        )}

        <div className="label-mono section-rule pb-[10px] pt-[30px]">Data</div>
        <Row
          title="History"
          description="Kept in this browser. Deleting is immediate and permanent."
        >
          <Link
            href="/history"
            className="rounded-[2px] border border-line px-[9px] py-[5px] font-mono text-[11px] text-ink-2 no-underline hover:text-ink hover:no-underline"
          >
            Open
          </Link>
        </Row>
      </div>
    </section>
  );
}
