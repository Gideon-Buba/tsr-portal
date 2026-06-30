import Joyride, { STATUS, type CallBackProps } from '../../lib/joyride'
import { tourStyles } from './tourStyles'

const steps = [
  {
    target: '.tour-detail-header',
    title: 'Initiative Header',
    content: 'This card is your control panel. Everything you need to update the initiative\'s live state is right here — no need to open any settings or forms.',
    placement: 'bottom' as const,
    disableBeacon: true,
  },
  {
    target: '.tour-detail-status',
    title: 'Lifecycle Status',
    content: 'This badge is a dropdown. Click it to move the initiative through its stages: Pipeline → Active → On Hold → Completed → Discontinued. Updates immediately.',
    placement: 'bottom-end' as const,
    disableBeacon: true,
  },
  {
    target: '.tour-detail-rag',
    title: 'RAG Status',
    content: 'The coloured dot and label is a dropdown. Green = On Track, Amber = At Risk, Red = Delayed. Change it the moment something shifts — this feeds the GD dashboard.',
    placement: 'bottom' as const,
    disableBeacon: true,
  },
  {
    target: '.tour-detail-progress',
    title: 'Progress',
    content: 'Type a number from 0–100 and click Update to set the completion percentage. The bar below reflects it instantly.',
    placement: 'bottom' as const,
    disableBeacon: true,
  },
  {
    target: '.tour-detail-tabs',
    title: 'Tabs',
    content: 'Each tab manages a different dimension of the initiative. Every tab has a ? button — click it for a glossary of terms used in that section.',
    placement: 'bottom' as const,
    disableBeacon: true,
  },
  {
    target: '.tour-detail-tab-milestones',
    title: 'Milestones',
    content: 'Add time-bound checkpoints. Click the circle on any milestone to mark it complete — or click again to revert. Updates happen instantly in the background.',
    placement: 'bottom' as const,
    disableBeacon: true,
  },
  {
    target: '.tour-detail-tab-risks',
    title: 'Risks',
    content: 'Log risks with a severity level and mitigation plan. The Status column on each row is a dropdown — change it to Mitigated or Escalated inline without opening anything.',
    placement: 'bottom' as const,
    disableBeacon: true,
  },
  {
    target: '.tour-detail-tab-pilots',
    title: 'Pilots, Updates & Handover',
    content: 'Pilots tracks controlled test runs before rollout. Updates is a running log of progress notes. Handover is the final step — formally transferring the initiative to another department to close it out.',
    placement: 'bottom' as const,
    disableBeacon: true,
  },
]

interface DetailTourProps {
  run: boolean
  onFinish: () => void
}

export default function DetailTour({ run, onFinish }: DetailTourProps) {
  function handleCallback(data: CallBackProps) {
    const { status } = data
    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      onFinish()
    }
  }

  return (
    <Joyride
      steps={steps}
      run={run}
      continuous
      showSkipButton
      showProgress
      scrollToFirstStep
      styles={tourStyles}
      locale={{
        back: 'Back',
        close: 'Close',
        last: 'Done',
        next: 'Next',
        skip: 'Skip tour',
      }}
      callback={handleCallback}
    />
  )
}
