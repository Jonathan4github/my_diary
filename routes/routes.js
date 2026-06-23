import express from 'express';

import { getAllEntries, addEntry, getEntry, deleteEntry } from '../controllers/entries'

const router = express.Router();

router.route('/entries')
    .get(getAllEntries)
    .post(addEntry);

router.route('/entries/:id')
    .get(getEntry)
    .delete(deleteEntry);

export default router
