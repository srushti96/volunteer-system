const db = require('../config/db');

const sanitizeUser = (user) => {
  const { password, ...safe } = user;
  return safe;
};

exports.getProfile = async (req, res, next) => {
  try {
    const user = await db.findUserById(req.user.id);
    if (!user) return res.status(404).json({ error: 'Profile not found' });
    res.json({ volunteer: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, address, skills, availability } = req.body;

    // Volunteers can only update their own non-sensitive fields
    const allowedUpdates = {};
    if (name)         allowedUpdates.name = name.trim();
    if (phone)        allowedUpdates.phone = phone.trim();
    if (address)      allowedUpdates.address = address.trim();
    if (skills)       allowedUpdates.skills = Array.isArray(skills) ? skills : [skills];
    if (availability) allowedUpdates.availability = availability;

    const updated = await db.updateUser(req.user.id, allowedUpdates);
    if (!updated) return res.status(404).json({ error: 'User not found' });

    res.json({ volunteer: sanitizeUser(updated) });
  } catch (err) {
    next(err);
  }
};

exports.getMyActivities = async (req, res, next) => {
  try {
    const activities = await db.getActivitiesByVolunteer(req.user.id);
    res.json({ activities });
  } catch (err) {
    next(err);
  }
};
