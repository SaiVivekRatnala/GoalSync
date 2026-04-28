// Shared with web version – same logic
const TEMPLATES = {
  placement: {
    keywords: /place|interview|job|hire|recruit|campus|career/i,
    phases: [
      { label: 'DSA Foundations', tasks: ['Study arrays & strings','Solve 10 easy problems','Study linked lists','Practice time complexity','Review sorting algorithms'] },
      { label: 'Core DSA Practice', tasks: ['Study trees & graphs','Solve 5 medium problems','Study DP basics','Practice binary search','Review recursion'] },
      { label: 'System Design', tasks: ['Study scalability','Learn about databases','Study load balancing','Read about microservices','Practice design interviews'] },
      { label: 'Projects & Portfolio', tasks: ['Build/polish 1 project','Write documentation','Deploy to GitHub','Create portfolio site','Record demo video'] },
      { label: 'Resume & Applications', tasks: ['Update resume','Write cover letter','Research companies','Apply to 10+ companies','Update LinkedIn'] },
      { label: 'Mock Interviews', tasks: ['Do 2 mock interviews','Practice behavioral Qs','Record yourself','Get peer feedback','Review weak areas'] },
      { label: 'Final Prep', tasks: ['Review all DSA','3 full mock interviews','Prepare questions','Rest and mental prep','Finalize applications'] },
    ],
  },
  fitness: {
    keywords: /fit|gym|workout|weight|run|exercise|health|strength|muscle/i,
    phases: [
      { label: 'Assessment & Setup', tasks: ['Measure fitness','Set targets','Plan schedule','Gather equipment','Consult doctor'] },
      { label: 'Foundation Building', tasks: ['Start 3x/week workouts','Track calories','Learn proper form','Build morning routine','Rest & recovery'] },
      { label: 'Strength Phase', tasks: ['Increase frequency','Add progressive overload','Optimize nutrition','Track measurements','Focus on compounds'] },
      { label: 'Endurance Phase', tasks: ['Add cardio sessions','Increase intensity','Refine diet','Track energy levels','Active recovery'] },
      { label: 'Peak Performance', tasks: ['Push limits','Fine-tune nutrition','Track all metrics','Address weak spots','Maintain consistency'] },
      { label: 'Habit Consolidation', tasks: ['Maintain habits','Inspire others','Document progress','Plan next goal','Celebrate milestones'] },
      { label: 'Long-Term Plan', tasks: ['Set 3-month goals','Maintenance plan','Schedule checkups','Join community','Review & iterate'] },
    ],
  },
  default: {
    keywords: null,
    phases: [
      { label: 'Research & Setup', tasks: ['Define objectives','Research best practices','Gather resources','Create action plan','Set milestones'] },
      { label: 'Foundation Phase', tasks: ['Initial setup','Learn core concepts','Build habits','Track progress','Daily review'] },
      { label: 'Build Momentum', tasks: ['Increase output','Identify blockers','Adjust plan','Seek feedback','Push through'] },
      { label: 'Deep Work Phase', tasks: ['Focus on deliverables','Minimize distractions','Track metrics','Iterate on feedback','Document progress'] },
      { label: 'Quality & Review', tasks: ['Review all work','Fix issues','Get feedback','Polish deliverables','Prepare final push'] },
      { label: 'Final Push', tasks: ['Complete remaining','Final quality check','Prepare presentation','Buffer time','Wrap up'] },
      { label: 'Launch & Reflect', tasks: ['Submit final work','Collect feedback','Document lessons','Plan next steps','Celebrate'] },
    ],
  },
}

function detectCategory(title) {
  for (const [key, tmpl] of Object.entries(TEMPLATES)) {
    if (tmpl.keywords && tmpl.keywords.test(title)) return key
  }
  return 'default'
}

function parseDays(title) {
  const m = title.match(/(\d+)\s*(day|week|month)/i)
  if (!m) return 30
  const n = parseInt(m[1])
  if (m[2][0] === 'w') return n * 7
  if (m[2][0] === 'm') return n * 30
  return n
}

export function generateGoalBreakdown(title) {
  const days = parseDays(title)
  const weeks = Math.min(Math.ceil(days / 7), 7)
  const cat = detectCategory(title)
  const tmpl = TEMPLATES[cat]
  const milestones = []
  for (let i = 0; i < weeks; i++) {
    const phase = tmpl.phases[i] || tmpl.phases[tmpl.phases.length - 1]
    milestones.push({
      id: Date.now() + i * 100,
      week: i + 1,
      label: phase.label,
      startDay: i * 7 + 1,
      endDay: Math.min((i + 1) * 7, days),
      done: false,
      tasks: phase.tasks.map((t, j) => ({ id: Date.now() + i * 100 + j, title: t, done: false })),
    })
  }
  return { category: cat, days, weeks, milestones, totalTasks: milestones.reduce((s, m) => s + m.tasks.length, 0) }
}

export function genId() { return Date.now() + Math.floor(Math.random() * 10000) }

export function formatRelativeDate(dateStr) {
  if (!dateStr) return ''
  const days = Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days === -1) return 'Yesterday'
  if (days < 0) return `${Math.abs(days)}d overdue`
  if (days < 7) return `In ${days}d`
  return `In ${Math.floor(days / 7)}w`
}

export function generateSeedData() {
  const today = new Date().toISOString().split('T')[0]
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]
  const tasks = [
    { id: genId(), title: 'Review system design concepts', description: 'Focus on distributed systems', priority: 'High', category: 'Learning', dueDate: today, dueTime: '10:00', status: 'pending', estimatedTime: 60, createdAt: Date.now(), hour: 9, completedAt: null, reminder: '15' },
    { id: genId()+1, title: 'Complete 5 LeetCode problems', priority: 'Medium', category: 'Learning', dueDate: today, status: 'pending', estimatedTime: 90, createdAt: Date.now(), hour: 13, completedAt: null, reminder: '' },
    { id: genId()+2, title: 'Go for a 30-min run', priority: 'Medium', category: 'Health', dueDate: today, status: 'completed', completedAt: Date.now()-3600000, createdAt: Date.now()-7200000, hour: 7, reminder: '' },
    { id: genId()+3, title: 'Update portfolio website', priority: 'Low', category: 'Work', dueDate: tomorrow, status: 'pending', estimatedTime: 120, createdAt: Date.now(), hour: new Date().getHours(), completedAt: null, reminder: '' },
  ]
  const breakdown = generateGoalBreakdown('Prepare for placements in 60 days')
  const goals = [{
    id: genId()+10,
    title: 'Prepare for placements in 60 days',
    deadline: new Date(Date.now() + 60*86400000).toISOString().split('T')[0],
    category: 'Career', emoji: '🎯', progress: 15, createdAt: Date.now(), ...breakdown,
  }]
  return { tasks, goals }
}
