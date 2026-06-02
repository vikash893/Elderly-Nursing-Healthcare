const express = require('express');
const User = require('../models/user');
const Request = require('../models/request');
const { getDistance } = require('../utils/locations');

const requestRouter = express.Router();

requestRouter.post('/send-request', async (req, res) => {
  try {
    const { patientEmail, helperEmail } = req.body;

    if (!patientEmail) {
      return res.status(400).json({ error: 'Patient email is required' });
    }

    const patient = await User.findOne({ email: patientEmail });
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    if (patient.role !== 'patient') {
      return res.status(400).json({ error: 'Only patients can send requests' });
    }

    const helpers = helperEmail
      ? await User.find({ email: helperEmail, role: 'helper' })
      : await User.find({ role: 'helper' });

    if (!helpers || helpers.length === 0) {
      return res.status(404).json({ error: 'No helper found' });
    }

    let sentCount = 0;

    for (const helper of helpers) {
      const distance = getDistance(
        Number(patient.lat),
        Number(patient.lng),
        Number(helper.lat),
        Number(helper.lng)
      );

      if (distance <= 5) {
        const existingRequest = await Request.findOne({
          patientEmail: patient.email,
          helperEmail: helper.email,
          status: 'pending'
        });

        if (!existingRequest) {
          await Request.create({
            patientEmail: patient.email,
            helperEmail: helper.email
          });
          sentCount++;
        }
      }
    }

    if (sentCount === 0) {
      return res.status(400).json({ error: 'No nearby helpers were available or request already sent' });
    }

    return res.status(200).json({ message: 'Request sent successfully', sentCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

requestRouter.get('/helper-requests', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ error: 'Helper email is required' });
    }

    const requests = await Request.find({ helperEmail: email, status: 'pending' });
    res.json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

requestRouter.get('/patient-requests', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ error: 'Patient email is required' });
    }

    const requests = await Request.find({ patientEmail: email });
    res.json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

requestRouter.put('/accept/:id', async (req, res) => {
  try {
    const request = await Request.findByIdAndUpdate(
      req.params.id,
      { status: 'accepted' },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    res.json(request);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

requestRouter.put('/reject/:id', async (req, res) => {
  try {
    const request = await Request.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected' },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    res.json(request);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = requestRouter;
