const db = require('../config/db');

const sanitizeUser = (user) => {
  const { password, ...safe } = user;
  return safe;
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const stats = await db.getStats();
    // Strip passwords from embedded user records
    if (stats.recentRegistrations) {
      stats.recentRegistrations = stats.recentRegistrations.map(sanitizeUser);
    }
    res.json({ stats });
  } catch (err) {
    next(err);
  }
};

exports.getAllVolunteers = async (req, res, next) => {
  try {
    const { search, status, skills, page = 1, limit = 10 } = req.query;
    let volunteers = await db.getVolunteers();

    // Filter
    if (search) {
      const q = search.toLowerCase();
      volunteers = volunteers.filter(v =>
        v.name.toLowerCase().includes(q) ||
        v.email.toLowerCase().includes(q) ||
        v.phone?.includes(q)
      );
    }
    if (status) {
      volunteers = volunteers.filter(v => v.status === status);
    }
    if (skills) {
      const skillList = skills.split(',').map(s => s.trim().toLowerCase());
      volunteers = volunteers.filter(v =>
        v.skills?.some(s => skillList.includes(s.toLowerCase()))
      );
    }

    // Paginate
    const total = volunteers.length;
    const start = (Number(page) - 1) * Number(limit);
    const paginated = volunteers
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(start, start + Number(limit))
      .map(sanitizeUser);

    res.json({
      volunteers: paginated,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getVolunteerById = async (req, res, next) => {
  try {
    const user = await db.findUserById(req.params.id);
    if (!user || user.role !== 'volunteer') {
      return res.status(404).json({ error: 'Volunteer not found' });
    }
    const activities = await db.getActivitiesByVolunteer(req.params.id);
    res.json({ volunteer: sanitizeUser(user), activities });
  } catch (err) {
    next(err);
  }
};

exports.updateVolunteerStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['active', 'pending', 'rejected'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(', ')}` });
    }

    const updated = await db.updateUser(req.params.id, { status });
    if (!updated) return res.status(404).json({ error: 'Volunteer not found' });

    res.json({ volunteer: sanitizeUser(updated), message: `Volunteer ${status}` });
  } catch (err) {
    next(err);
  }
};

exports.updateVolunteer = async (req, res, next) => {
  try {
    const { name, phone, address, skills, availability } = req.body;
    const updates = {};
    if (name)         updates.name = name.trim();
    if (phone)        updates.phone = phone.trim();
    if (address)      updates.address = address.trim();
    if (skills)       updates.skills = Array.isArray(skills) ? skills : [skills];
    if (availability) updates.availability = availability;

    const updated = await db.updateUser(req.params.id, updates);
    if (!updated) return res.status(404).json({ error: 'Volunteer not found' });
    res.json({ volunteer: sanitizeUser(updated) });
  } catch (err) {
    next(err);
  }
};

exports.deleteVolunteer = async (req, res, next) => {
  try {
    const user = await db.findUserById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Volunteer not found' });
    if (user.role === 'admin') return res.status(403).json({ error: 'Cannot delete admin accounts' });

    const deleted = await db.deleteUser(req.params.id);
    res.json({ message: 'Volunteer deleted', deleted });
  } catch (err) {
    next(err);
  }
};
