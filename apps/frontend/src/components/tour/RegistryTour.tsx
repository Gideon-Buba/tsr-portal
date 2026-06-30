import Joyride, { STATUS, type CallBackProps } from '../../lib/joyride'
import { tourStyles } from './tourStyles'

const steps = [
  {
    target: '.tour-registry-page',
    title: 'D/H Strategic Initiatives',
    content: 'This is where all strategic initiatives tracked by the group live. You can see their health, progress, and status at a glance — and drill into any one for the full picture.',
    placement: 'center' as const,
    disableBeacon: true,
  },
  {
    target: '.tour-registry-search',
    title: 'Search',
    content: 'Search across initiative titles, sponsors, and department owners. Results filter as you type.',
    placement: 'bottom' as const,
    disableBeacon: true,
  },
  {
    target: '.tour-registry-filters',
    title: 'Status Filters',
    content: 'Filter by lifecycle stage — Pipeline (not yet started), Active (in delivery), On Hold (paused), Completed, or Discontinued. "All" shows everything.',
    placement: 'bottom' as const,
    disableBeacon: true,
  },
  {
    target: '.tour-registry-help',
    title: 'Terminology Guide',
    content: 'Not sure what a term means? Click this to open a glossary covering RAG status, initiative statuses, progress %, and more.',
    placement: 'bottom' as const,
    disableBeacon: true,
  },
  {
    target: '.tour-registry-new',
    title: 'New Initiative',
    content: 'Register a new initiative here. You\'ll set the title, sponsor, department owner, and target dates. It starts in Pipeline at 0% progress.',
    placement: 'bottom-end' as const,
    disableBeacon: true,
  },
  {
    target: '.tour-registry-table',
    title: 'Initiative Table',
    content: 'Each row shows the initiative name and target date, its department, sponsor, lifecycle status, RAG health dot, and completion bar. Rows are clickable.',
    placement: 'top' as const,
    disableBeacon: true,
  },
  {
    target: '.tour-registry-table',
    title: 'Open an Initiative',
    content: 'Click any row to open the full detail view — where you manage milestones, risks, pilots, progress updates, and the eventual handover.',
    placement: 'top' as const,
    disableBeacon: true,
  },
]

interface RegistryTourProps {
  run: boolean
  onFinish: () => void
}

export default function RegistryTour({ run, onFinish }: RegistryTourProps) {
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
