const express = require('express');
const router = express.Router();
const { supabase } = require('../lib/supabase');

// Get all employees
router.get('/', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('employees')
            .select('*, roles(name), departments(name)');

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get employee profile by Auth User ID
router.get('/profile/:userId', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('employees')
            .select('*, roles(name), departments(name)')
            .eq('user_id', req.params.userId)
            .single();

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get single employee
router.get('/:id', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('employees')
            .select('*, roles(name), departments(name)')
            .eq('id', req.params.id)
            .single();

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Update employee
router.put('/:id', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('employees')
            .update(req.body)
            .eq('id', req.params.id)
            .select();

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Delete employee (Soft delete or hard delete depending on policy, here hard delete for simplicity)
router.delete('/:id', async (req, res) => {
    try {
        // Also delete from auth users if needed, but typically we just disable
        const { error } = await supabase
            .from('employees')
            .delete()
            .eq('id', req.params.id);

        if (error) throw error;
        res.json({ message: 'Employee deleted successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
