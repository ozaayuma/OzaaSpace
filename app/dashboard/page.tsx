import FloatingGrid from '@/components/dashboard/FloatingGrid'
import WeatherWidget from '@/components/dashboard/WeatherWidget'
import TodoWidget from '@/components/dashboard/TodoWidget'
import CountdownWidget from '@/components/dashboard/CountdownWidget'

export default function DashboardPage() {
  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="min-h-screen pt-6">
      <div className="px-6 mb-2">
        <h1 className="text-2xl font-semibold">Command Center</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>
          {today}
        </p>
      </div>
      <FloatingGrid>
        <WeatherWidget />
        <TodoWidget />
        <CountdownWidget />
      </FloatingGrid>
    </div>
  )
}
