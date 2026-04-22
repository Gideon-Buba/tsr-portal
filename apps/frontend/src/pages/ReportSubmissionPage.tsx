import { useState } from 'react'
import { Check, Loader2 } from 'lucide-react'

const STEPS = [
  { id: 1, label: 'Overview'   },
  { id: 2, label: 'Initiatives'},
  { id: 3, label: 'Risks'      },
  { id: 4, label: 'Milestones' },
  { id: 5, label: 'Review'     },
]

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-0">
      {STEPS.map((step, i) => {
        const done    = step.id < current
        const active  = step.id === current
        return (
          <div key={step.id} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={[
                  'w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium transition-colors duration-150',
                  done   ? 'bg-accent text-text-inverse'         : '',
                  active ? 'bg-accent-dim border border-accent text-accent' : '',
                  !done && !active ? 'bg-bg-subtle border border-border text-text-muted' : '',
                ].join(' ')}
              >
                {done ? <Check size={13} strokeWidth={2} /> : step.id}
              </div>
              <span
                className={[
                  'text-[11px] font-medium whitespace-nowrap',
                  active ? 'text-accent' : done ? 'text-text-secondary' : 'text-text-muted',
                ].join(' ')}
              >
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={[
                  'h-px w-16 mb-5 mx-1 transition-colors duration-150',
                  done ? 'bg-accent' : 'bg-border',
                ].join(' ')}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

function OverviewStep() {
  return (
    <div className="space-y-5">
      <div>
        <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">
          Reporting Period
        </label>
        <select className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm focus:border-accent focus:outline-none appearance-none">
          <option>Q1 2026</option>
        </select>
      </div>
      <div>
        <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">
          Division / Department
        </label>
        <input
          readOnly
          value="Enterprise Performance Management"
          className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-secondary text-sm cursor-not-allowed"
        />
      </div>
      <div>
        <label className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">
          Executive Summary
        </label>
        <textarea
          rows={5}
          placeholder="Provide a brief summary of this reporting period's performance and key highlights…"
          className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:outline-none resize-y min-h-[100px]"
        />
      </div>
    </div>
  )
}

function PlaceholderStep({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-12 h-12 rounded-md bg-bg-subtle flex items-center justify-center mb-4">
        <Loader2 size={20} strokeWidth={1.5} className="text-text-muted" />
      </div>
      <p className="text-text-secondary text-sm font-medium">{label}</p>
      <p className="text-text-muted text-sm mt-1">This section will be populated with the relevant form fields.</p>
    </div>
  )
}

export default function ReportSubmissionPage() {
  const [step, setStep] = useState(1)
  const [saving] = useState(false)

  function handleNext() { if (step < STEPS.length) setStep((s) => s + 1) }
  function handleBack() { if (step > 1) setStep((s) => s - 1) }

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-syne font-bold text-text-primary text-2xl">Submit Report</h1>
          <p className="text-text-secondary text-sm mt-1">
            Enterprise Performance Management &mdash; Q1 2026
          </p>
        </div>
        <div className="flex items-center gap-2 text-text-muted text-xs font-mono">
          {saving
            ? <><Loader2 size={12} strokeWidth={1.5} className="animate-spin" /> Saving…</>
            : 'Last saved: 2 mins ago'
          }
        </div>
      </div>

      {/* Step indicator */}
      <div className="bg-bg-surface border border-border rounded-md px-8 py-6">
        <StepIndicator current={step} />
      </div>

      {/* Step content */}
      <div className="bg-bg-surface border border-border rounded-md px-8 py-7">
        <h2 className="font-syne font-semibold text-text-primary text-lg mb-6">
          {STEPS[step - 1].label}
        </h2>
        {step === 1 && <OverviewStep />}
        {step !== 1 && step !== STEPS.length && <PlaceholderStep label={STEPS[step - 1].label} />}
        {step === STEPS.length && (
          <div className="space-y-4">
            <div className="bg-accent-dim border border-accent rounded-md px-5 py-4">
              <p className="text-accent text-sm font-medium">Ready to submit</p>
              <p className="text-text-secondary text-sm mt-1">
                Review all sections before submitting. Once submitted, your report will be sent to your department head for review.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleBack}
          disabled={step === 1}
          className="border border-border-strong text-text-primary text-sm font-medium px-4 py-2 rounded hover:bg-bg-subtle transition-colors duration-120 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Back
        </button>

        {step < STEPS.length ? (
          <button
            onClick={handleNext}
            className="bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium px-4 py-2 rounded transition-colors duration-120"
          >
            Continue
          </button>
        ) : (
          <button className="bg-accent hover:bg-accent-hover text-text-inverse text-sm font-medium px-4 py-2 rounded transition-colors duration-120 flex items-center gap-2">
            Submit Report
          </button>
        )}
      </div>
    </div>
  )
}
