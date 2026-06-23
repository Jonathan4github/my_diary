import entries from '../models/entries';

const getAllEntries = (req, res) => {
    res.status(200).json({
        message: 'entries retrieve successfully',
        data: entries 
    });
}

const getEntry = (req, res) => {
    const entryId = req.params.id

    const data = entries.find((entry) => entry.id == entryId)

    if (data === undefined) {
        return res.status(404)
        .json({
            message: 'entry with the given id not found',
        })
    }
 
    res.status(200).json({
        message: 'entry retrieve successfully',
        data
    });
}

const addEntry = (req, res) => {
    const { title, entry } = req.body;

    if (typeof title !== 'string' || title.trim() === '') {
        return res
            .status(422)
            .json({
                message: 'title is required and must not be empty',
            })
    }

    if (typeof entry !== 'string' || entry.trim() === '') {
        return res
            .status(422)
            .json({
                message: 'entry is required and must not be empty',
            })
    }

    const data = {
        id: entries.length + 1,
        date: new Date(),
        title: title.trim(),
        entry: entry.trim()
    }

    entries.push(data),

    res.status(200).json({
            message: 'entry created successfully',
            data: data 
    })
}

const deleteEntry = (req, res) => {
    const entryId = req.params.id
    
    const data = entries.find((entry) => entry.id == entryId)
    
    if (data === undefined) {
        return res.status(404)
        .json({
            message: 'entry with the given id not found',
        })
    }
    
    const index = entries.indexOf(data)
    entries.splice(index, 1)

    return res.status(200).json({
        message: 'entry with the given id has been deleted successfully',
        data: entries
    })
}

export { getAllEntries, getEntry, addEntry, deleteEntry };
