interface CommitteeRole {
  role: string
  people: { name: string; details?: string }[]
}

interface CommitteeGroup {
  title: string
  id: string
  roles: CommitteeRole[]
}

// Use the dedicated organising and core committee directory for display names.
export const committee: CommitteeGroup[] = [
  {
    title: 'Patrons',
    id: 'patrons',
    roles: [
      { role: 'Patron', people: [{ name: 'Prof. P. Prakash Babu', details: 'Vice-Chancellor' }] },
      { role: 'Co-Patrons', people: [
        { name: 'Dr. R. Nakeeran', details: 'Dean' },
        { name: 'Dr. K. Suresh Joseph', details: 'Head of the Department' },
      ] },
    ],
  },
  {
    title: 'Faculty leadership',
    id: 'faculty',
    roles: [
      { role: 'Faculty Coordinators', people: [{ name: 'Dr. R. Sunitha' }, { name: 'Dr. Shivakumar' }] },
      { role: 'Faculty Vice-Coordinator', people: [{ name: 'Dr. Sukhvinder Singh' }] },
      { role: 'Technical Events In-Charge', people: [{ name: 'Dr. T. Chithralekha' }] },
      { role: 'Non-Technical Events In-Charge', people: [{ name: 'Dr. S. Sivasathya' }] },
    ],
  },
  {
    title: 'Student office bearers',
    id: 'student-office',
    roles: [
      { role: 'General Secretary', people: [{ name: 'Divyanshu Yadav', details: 'MCA · 2nd year' }] },
      { role: 'Joint Secretaries', people: [
        { name: 'Urla Saran Tej', details: 'MCA · 2nd year' },
        { name: 'Sravya Isukapatla', details: 'B.Sc. · 4th year' },
      ] },
      { role: 'Treasurers', people: [
        { name: 'Hardik Gupta', details: 'MCA · 2nd year' },
        { name: 'Trinayani D', details: 'B.Sc. · 4th year' },
      ] },
    ],
  },
  {
    title: 'Event & domain heads',
    id: 'event-heads',
    roles: [
      { role: 'Technical', people: [{ name: 'Aditya Chauhan', details: 'MCA · 2nd year' }, { name: 'Subhrajit Biswas', details: 'MCA · 2nd year' }] },
      { role: 'Non-Technical', people: [{ name: 'Adhira', details: 'M.Sc. DA · 2nd year' }, { name: 'Vishal', details: 'B.Tech. · 3rd year' }] },
      { role: 'Cultural', people: [{ name: 'Sri Laxmi', details: 'M.Sc. DA · 2nd year' }, { name: 'Saranya', details: 'MCA · 2nd year' }] },
      { role: 'Sports', people: [{ name: 'Pritam Senapati', details: 'MCA · 2nd year' }, { name: 'Kamal', details: 'MCA · 2nd year' }] },
      { role: '24-Hour Hackathon', people: [{ name: 'Aswani Ranjan', details: 'MCA · 2nd year' }, { name: 'Roshan', details: 'MCA · 2nd year' }] },
    ],
  },
]
