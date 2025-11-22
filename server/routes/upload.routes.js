const express = require('express');
const router = express.Router();
const multer = require('multer');
const { supabase } = require('../lib/supabase');

const upload = multer({ storage: multer.memoryStorage() });

// Upload Document
router.post('/', upload.single('file'), async (req, res) => {
    const { employee_id, name, file_type } = req.body;
    const file = req.file;

    if (!file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }

    try {
        const fileName = `${employee_id}/${Date.now()}_${file.originalname}`;

        // 1. Upload to Supabase Storage
        const { data: storageData, error: storageError } = await supabase
            .storage
            .from('documents')
            .upload(fileName, file.buffer, {
                contentType: file.mimetype
            });

        if (storageError) throw storageError;

        // 2. Get Public URL
        const { data: publicUrlData } = supabase
            .storage
            .from('documents')
            .getPublicUrl(fileName);

        // 3. Save metadata to database
        const { data, error } = await supabase
            .from('documents')
            .insert([
                {
                    employee_id,
                    name,
                    file_url: publicUrlData.publicUrl,
                    file_type: file_type || file.mimetype
                }
            ])
            .select();

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get Documents for Employee
router.get('/:employee_id', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('documents')
            .select('*')
            .eq('employee_id', req.params.employee_id);

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
