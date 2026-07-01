import {
  findEntriesByUser,
  findEntryById,
  createEntry,
  deleteEntryById,
} from '../models/entries';

// The `authenticate` middleware runs before these and puts the logged-in user
// on req.user (see middleware/auth.js). We use req.user.id so each person only
// ever touches their own entries.

const getAllEntries = async (req, res) => {
  const data = await findEntriesByUser(req.user.id);

  res.status(200).json({
    message: 'entries retrieve successfully',
    data,
  });
};

const getEntry = async (req, res) => {
  const entryId = req.params.id;

  const data = await findEntryById(entryId, req.user.id);

  if (data === undefined) {
    return res.status(404).json({
      message: 'entry with the given id not found',
    });
  }

  res.status(200).json({
    message: 'entry retrieve successfully',
    data,
  });
};

const addEntry = async (req, res) => {
  const { title, entry } = req.body;

  if (typeof title !== 'string' || title.trim() === '') {
    return res.status(422).json({
      message: 'title is required and must not be empty',
    });
  }

  if (typeof entry !== 'string' || entry.trim() === '') {
    return res.status(422).json({
      message: 'entry is required and must not be empty',
    });
  }

  const data = await createEntry(req.user.id, title.trim(), entry.trim());

  res.status(201).json({
    message: 'entry created successfully',
    data,
  });
};

const deleteEntry = async (req, res) => {
  const entryId = req.params.id;

  const data = await deleteEntryById(entryId, req.user.id);

  if (data === undefined) {
    return res.status(404).json({
      message: 'entry with the given id not found',
    });
  }

  return res.status(200).json({
    message: 'entry with the given id has been deleted successfully',
    data,
  });
};

export { getAllEntries, getEntry, addEntry, deleteEntry };