/**
 * GoalSync – Smart Goal Breakdown Engine
 * Parses a goal description and generates weekly milestones with daily tasks
 */

const TEMPLATES = {
  placement: {
    keywords: /place|interview|job|hire|recruit|campus|career/i,
    phases: [
      {
        label: 'DSA Foundations',
        tasks: ['Study arrays & strings', 'Solve 10 easy LeetCode problems', 'Study linked lists', 'Practice time complexity analysis', 'Review sorting algorithms'],
      },
      {
        label: 'Core DSA Practice',
        tasks: ['Study trees & graphs', 'Solve 5 medium problems', 'Study dynamic programming basics', 'Practice binary search problems', 'Review recursion patterns'],
      },
      {
        label: 'System Design Basics',
        tasks: ['Study scalability concepts', 'Learn about databases & caching', 'Study load balancing', 'Read about microservices', 'Practice design interviews'],
      },
      {
        label: 'Projects & Portfolio',
        tasks: ['Build/polish 1 project', 'Write project documentation', 'Deploy to GitHub', 'Create/update portfolio site', 'Record project demo'],
      },
      {
        label: 'Resume & Applications',
        tasks: ['Update resume with projects', 'Write cover letter template', 'Research target companies', 'Apply to 10+ companies', 'Set up LinkedIn profile'],
      },
      {
        label: 'Mock Interviews',
        tasks: ['Do 2 mock coding interviews', 'Practice behavioral questions', 'Record yourself answering', 'Get feedback from peers', 'Review weak areas'],
      },
      {
        label: 'Final Preparation',
        tasks: ['Review all DSA patterns', 'Practice 3 full mock interviews', 'Prepare questions for interviewers', 'Rest and mental prep', 'Finalize applications'],
      },
    ],
  },
  fitness: {
    keywords: /fit|gym|workout|weight|run|exercise|health|strength|muscle/i,
    phases: [
      { label: 'Assessment & Setup', tasks: ['Measure current fitness', 'Set specific targets', 'Plan workout schedule', 'Gather equipment/gear', 'Consult nutritionist/doctor'] },
      { label: 'Foundation Building', tasks: ['Start 3x/week workouts', 'Track daily calories', 'Learn proper form', 'Build a morning routine', 'Rest & recovery practice'] },
      { label: 'Strength Phase', tasks: ['Increase workout frequency', 'Add progressive overload', 'Optimize nutrition plan', 'Track body measurements', 'Focus on compound lifts'] },
      { label: 'Endurance Phase', tasks: ['Add cardio sessions', 'Increase duration/intensity', 'Refine diet for goals', 'Track energy levels', 'Practice active recovery'] },
      { label: 'Peak Performance', tasks: ['Push intensity limits', 'Fine-tune nutrition', 'Track all metrics', 'Address weak spots', 'Maintain consistency'] },
      { label: 'Habit Consolidation', tasks: ['Maintain all habits', 'Help/inspire others', 'Document progress', 'Plan next fitness goal', 'Celebrate milestones'] },
      { label: 'Long-Term Plan', tasks: ['Set 3-month goals', 'Create maintenance plan', 'Schedule regular checkups', 'Join fitness community', 'Review & iterate'] },
    ],
  },
  learning: {
    keywords: /learn|study|course|skill|programming|language|code|read|book/i,
    phases: [
      { label: 'Discovery & Planning', tasks: ['Gather learning resources', 'Create study schedule', 'Set up environment', 'Read introductory material', 'Define success metrics'] },
      { label: 'Core Concepts', tasks: ['Study fundamentals', 'Take notes on key ideas', 'Complete 1 chapter/module', 'Practice exercises', 'Quiz yourself daily'] },
      { label: 'Hands-On Practice', tasks: ['Build a small project', 'Solve practice problems', 'Watch tutorial videos', 'Join study community', 'Review with flashcards'] },
      { label: 'Applied Learning', tasks: ['Work on real project', 'Teach concept to someone', 'Write blog post/notes', 'Identify knowledge gaps', 'Deep dive on weak areas'] },
      { label: 'Advanced Topics', tasks: ['Explore advanced concepts', 'Read secondary resources', 'Contribute to community', 'Build portfolio piece', 'Get peer feedback'] },
      { label: 'Review & Consolidate', tasks: ['Full material review', 'Practice mock assessment', 'Refine your project', 'Document learnings', 'Identify next skills'] },
      { label: 'Mastery & Share', tasks: ['Create summary document', 'Share on LinkedIn/blog', 'Mentor someone else', 'Plan advanced course', 'Celebrate achievement'] },
    ],
  },
  default: {
    keywords: null,
    phases: [
      { label: 'Research & Setup', tasks: ['Define clear objectives', 'Research best practices', 'Gather resources needed', 'Create action plan', 'Set milestones'] },
      { label: 'Foundation Phase', tasks: ['Complete initial setup', 'Learn core concepts', 'Build basic habits', 'Track daily progress', 'Review daily'] },
      { label: 'Build Momentum', tasks: ['Increase daily output', 'Identify blockers', 'Adjust plan as needed', 'Seek feedback', 'Push through resistance'] },
      { label: 'Deep Work Phase', tasks: ['Focus on main deliverables', 'Minimize distractions', 'Track key metrics', 'Iterate on feedback', 'Document progress'] },
      { label: 'Quality & Review', tasks: ['Review all work done', 'Fix issues found', 'Seek external feedback', 'Polish deliverables', 'Prepare for final push'] },
      { label: 'Final Push', tasks: ['Complete remaining tasks', 'Final quality check', 'Prepare for presentation', 'Buffer for surprises', 'Wrap up loose ends'] },
      { label: 'Launch & Reflect', tasks: ['Launch/submit final work', 'Collect feedback', 'Document lessons learned', 'Plan next steps', 'Celebrate the win'] },
    ],
  },
}

/**
 * Detect goal category from title
 */
function detectCategory(title) {
  for (const [key, tmpl] of Object.entries(TEMPLATES)) {
    if (tmpl.keywords && tmpl.keywords.test(title)) return key
  }
  return 'default'
}

/**
 * Parse "X days" from goal title
 */
function parseDays(title) {
  const match = title.match(/(\d+)\s*(day|week|month)/i)
  if (!match) return 30
  const num = parseInt(match[1])
  const unit = match[2].toLowerCase()
  if (unit === 'week') return num * 7
  if (unit === 'month') return num * 30
  return num
}

/**
 * Main export: generates milestones from a goal title
 */
export function generateGoalBreakdown(title) {
  const days = parseDays(title)
  const weeks = Math.min(Math.ceil(days / 7), 7)
  const category = detectCategory(title)
  const template = TEMPLATES[category]

  const milestones = []
  for (let i = 0; i < weeks; i++) {
    const phase = template.phases[i] || template.phases[template.phases.length - 1]
    const startDay = i * 7 + 1
    const endDay = Math.min((i + 1) * 7, days)

    milestones.push({
      id: Date.now() + i * 100,
      week: i + 1,
      label: phase.label,
      startDay,
      endDay,
      done: false,
      tasks: phase.tasks.map((taskTitle, j) => ({
        id: Date.now() + i * 100 + j,
        title: taskTitle,
        done: false,
        day: startDay + j,
      })),
    })
  }

  return {
    category,
    days,
    weeks,
    milestones,
    totalTasks: milestones.reduce((s, m) => s + m.tasks.length, 0),
  }
}

/**
 * Calculate days remaining until deadline
 */
export function daysUntil(dateStr) {
  if (!dateStr) return null
  const diff = new Date(dateStr).getTime() - Date.now()
  return Math.ceil(diff / 86400000)
}

/**
 * Format relative date
 */
export function formatRelativeDate(dateStr) {
  if (!dateStr) return ''
  const days = daysUntil(dateStr)
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days === -1) return 'Yesterday'
  if (days < 0) return `${Math.abs(days)}d overdue`
  if (days < 7) return `In ${days}d`
  if (days < 30) return `In ${Math.floor(days / 7)}w`
  return `In ${Math.floor(days / 30)}mo`
}

/**
 * Get priority color class
 */
export function getPriorityClass(priority) {
  return { High: 'tag-high', Medium: 'tag-medium', Low: 'tag-low' }[priority] || 'tag-low'
}

/**
 * Generate unique ID
 */
export function genId() {
  return Date.now() + Math.floor(Math.random() * 10000)
}

/**
 * Generate sample seed data for new users
 */
export function generateSeedData() {
  const today = new Date().toISOString().split('T')[0]
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

  const tasks = [
    {
      id: genId(), title: 'Review system design concepts',
      description: 'Focus on distributed systems & scalability', priority: 'High',
      category: 'Learning', dueDate: today, dueTime: '10:00', status: 'pending',
      estimatedTime: 60, createdAt: Date.now(), hour: 9, completedAt: null, reminder: '15',
    },
    {
      id: genId() + 1, title: 'Complete 5 LeetCode problems',
      description: 'Focus on arrays, strings and dynamic programming', priority: 'Medium',
      category: 'Learning', dueDate: today, dueTime: '14:00', status: 'pending',
      estimatedTime: 90, createdAt: Date.now(), hour: 13, completedAt: null, reminder: '',
    },
    {
      id: genId() + 2, title: 'Go for a 30-minute run',
      priority: 'Medium', category: 'Health', dueDate: today, status: 'completed',
      completedAt: Date.now() - 3600000, createdAt: Date.now() - 7200000, hour: 7, reminder: '',
    },
    {
      id: genId() + 3, title: 'Update portfolio website',
      description: 'Add recent projects and update bio', priority: 'Low',
      category: 'Work', dueDate: tomorrow, status: 'pending', estimatedTime: 120,
      createdAt: Date.now(), hour: new Date().getHours(), completedAt: null, reminder: '',
    },
    {
      id: genId() + 4, title: 'Read 20 pages of Clean Code',
      priority: 'Low', category: 'Learning', dueDate: yesterday, status: 'completed',
      completedAt: Date.now() - 86400000, createdAt: Date.now() - 90000000, hour: 20, reminder: '',
    },
  ]

  const breakdown = generateGoalBreakdown('Prepare for placements in 60 days')
  const goals = [
    {
      id: genId() + 10,
      title: 'Prepare for placements in 60 days',
      deadline: new Date(Date.now() + 60 * 86400000).toISOString().split('T')[0],
      category: 'Career',
      emoji: '🎯',
      progress: 15,
      createdAt: Date.now(),
      ...breakdown,
    },
  ]

  return { tasks, goals }
}
