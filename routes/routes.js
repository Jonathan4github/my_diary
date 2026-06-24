import express from 'express';

import { getAllEntries, addEntry, getEntry, deleteEntry } from '../controllers/entries'
import { register, login } from '../controllers/auth'
import authenticate from '../middleware/auth'

const router = express.Router();

// Auth routes are OPEN — anyone can register or log in to get a token.
router.post('/auth/register', register);
router.post('/auth/login', login);

// Entry routes are PROTECTED. We put `authenticate` first, so every request
// must carry a valid token before it can reach the entry controllers.
router.route('/entries')
    .get(authenticate, getAllEntries)
    .post(authenticate, addEntry);

router.route('/entries/:id')
    .get(authenticate, getEntry)
    .delete(authenticate, deleteEntry);

export default router