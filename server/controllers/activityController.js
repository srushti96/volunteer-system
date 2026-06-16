const db = require('../config/db');

exports.getAllActivities = async (req, res, next) => {
  try {
    const activities = await db.getAllActivities();
    res.json({ activities });
  } catch (err) {
    next(err);
  }
};

exports.createActivity = async (req, res, next) => {
  try {
    const { volunteerId, eventName, participationDate, hoursLogged } = req.body;

    if (!volunteerId || !eventName || !participationDate) {
      return res.status(400).json({ error: 'volunteerId, eventName, and participationDate are required' });
    }

    const volunteer = await db.findUserById(volunteerId);
    if (!volunteer) return res.status(404).json({ error: 'Volunteer not found' });

    const activity = await db.createActivity({
      volunteerId,
      eventName,
      participationDate: new Date(participationDate),
      status: 'upcoming',
      hoursLogged: hoursLogged || 0,
    });

    res.status(201).json({ activity });
  } catch (err) {
    next(err);
  }
};
