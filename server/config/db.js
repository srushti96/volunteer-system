/**
 * In-memory data store — swap out for Mongoose/Sequelize without touching controllers.
 * All methods return Promises to match async DB driver contracts.
 */
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// ── Seed data ──────────────────────────────────────────────────────────────────
const ADMIN_PASSWORD_HASH = bcrypt.hashSync('admin123', 10);
const VOL_PASSWORD_HASH   = bcrypt.hashSync('volunteer123', 10);

const users = [
  {
    id: 'admin-001',
    name: 'Sarah Mitchell',
    email: 'admin@volunteerHub.org',
    password: ADMIN_PASSWORD_HASH,
    role: 'admin',
    phone: '+1-555-0100',
    address: '100 Civic Center Dr, Springfield',
    skills: ['Leadership', 'Event Management'],
    availability: 'Full-time',
    status: 'active',
    createdAt: new Date('2024-01-01'),
  },
  {
    id: 'vol-001',
    name: 'James Carter',
    email: 'james@example.com',
    password: VOL_PASSWORD_HASH,
    role: 'volunteer',
    phone: '+1-555-0201',
    address: '42 Maple St, Springfield',
    skills: ['Teaching', 'First Aid'],
    availability: 'Weekends',
    status: 'active',
    createdAt: new Date('2024-02-15'),
  },
  {
    id: 'vol-002',
    name: 'Priya Nair',
    email: 'priya@example.com',
    password: VOL_PASSWORD_HASH,
    role: 'volunteer',
    phone: '+1-555-0202',
    address: '7 Oak Ave, Springfield',
    skills: ['Coding', 'Design'],
    availability: 'Evenings',
    status: 'pending',
    createdAt: new Date('2024-03-10'),
  },
  {
    id: 'vol-003',
    name: 'Marcus Lee',
    email: 'marcus@example.com',
    password: VOL_PASSWORD_HASH,
    role: 'volunteer',
    phone: '+1-555-0203',
    address: '15 Pine Rd, Springfield',
    skills: ['Cooking', 'Logistics'],
    availability: 'Flexible',
    status: 'active',
    createdAt: new Date('2024-04-05'),
  },
  {
    id: 'vol-004',
    name: 'Aisha Johnson',
    email: 'aisha@example.com',
    password: VOL_PASSWORD_HASH,
    role: 'volunteer',
    phone: '+1-555-0204',
    address: '88 Birch Blvd, Springfield',
    skills: ['Counseling', 'Languages'],
    availability: 'Weekdays',
    status: 'rejected',
    createdAt: new Date('2024-04-20'),
  },
];

const activities = [
  {
    id: 'act-001',
    volunteerId: 'vol-001',
    eventName: 'Community Food Drive',
    participationDate: new Date('2024-05-12'),
    status: 'completed',
    hoursLogged: 6,
  },
  {
    id: 'act-002',
    volunteerId: 'vol-001',
    eventName: 'Youth Coding Workshop',
    participationDate: new Date('2024-06-08'),
    status: 'upcoming',
    hoursLogged: 0,
  },
  {
    id: 'act-003',
    volunteerId: 'vol-003',
    eventName: 'Park Cleanup Initiative',
    participationDate: new Date('2024-05-25'),
    status: 'completed',
    hoursLogged: 4,
  },
];

// ── Store API ──────────────────────────────────────────────────────────────────
const db = {
  // Users
  findUserByEmail: (email) => Promise.resolve(users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null),
  findUserById:    (id)    => Promise.resolve(users.find(u => u.id === id) || null),
  getAllUsers:     ()      => Promise.resolve([...users]),
  getVolunteers:  ()      => Promise.resolve(users.filter(u => u.role === 'volunteer')),

  createUser: async (data) => {
    const hashed = await bcrypt.hash(data.password, 10);
    const user = {
      id: uuidv4(),
      ...data,
      password: hashed,
      role: 'volunteer',
      status: 'pending',
      createdAt: new Date(),
    };
    users.push(user);
    return user;
  },

  updateUser: (id, updates) => {
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) return Promise.resolve(null);
    users[idx] = { ...users[idx], ...updates, updatedAt: new Date() };
    return Promise.resolve(users[idx]);
  },

  deleteUser: (id) => {
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) return Promise.resolve(false);
    users.splice(idx, 1);
    return Promise.resolve(true);
  },

  // Activities
  getActivitiesByVolunteer: (volunteerId) =>
    Promise.resolve(activities.filter(a => a.volunteerId === volunteerId)),

  getAllActivities: () => Promise.resolve([...activities]),

  createActivity: (data) => {
    const activity = { id: uuidv4(), ...data, createdAt: new Date() };
    activities.push(activity);
    return Promise.resolve(activity);
  },

  // Analytics
  getStats: () => {
    const volunteers = users.filter(u => u.role === 'volunteer');
    return Promise.resolve({
      total:    volunteers.length,
      active:   volunteers.filter(v => v.status === 'active').length,
      pending:  volunteers.filter(v => v.status === 'pending').length,
      rejected: volunteers.filter(v => v.status === 'rejected').length,
      recentRegistrations: volunteers
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5),
      totalActivities:    activities.length,
      completedActivities: activities.filter(a => a.status === 'completed').length,
    });
  },
};

module.exports = db;
