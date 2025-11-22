const express = require('express');
const router = express.Router();
const { supabase } = require('../lib/supabase');

// Clock In
router.post('/clock-in', async (req, res) => {
    const { employee_id } = req.body;
    const today = new Date().toISOString().split('T')[0];

    try {
        // Check if already clocked in
        const { data: existing } = await supabase
            .from('attendance')
            .select('*')
            .eq('employee_id', employee_id)
            .eq('date', today)
            .single();

        if (existing) {
            return res.status(400).json({ message: 'Already clocked in for today' });
        }

        const { data, error } = await supabase
            .from('attendance')
            .insert([
                {
                    employee_id,
                    date: today,
                    clock_in: new Date().toISOString(),
                    status: 'present'
                }
            ])
            .select();

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Clock Out
router.post('/clock-out', async (req, res) => {
    const { employee_id } = req.body;
    const today = new Date().toISOString().split('T')[0];

    try {
        const { data: record, error: fetchError } = await supabase
            .from('attendance')
            .select('*')
            .eq('employee_id', employee_id)
            .eq('date', today)
            .single();

        if (fetchError || !record) {
            return res.status(400).json({ message: 'No clock-in record found for today' });
        }

        const clockOutTime = new Date();
        const clockInTime = new Date(record.clock_in);
        const totalHours = (clockOutTime - clockInTime) / (1000 * 60 * 60); // Hours

        const { data, error } = await supabase
            .from('attendance')
            .update({
                clock_out: clockOutTime.toISOString(),
                total_hours: parseFloat(totalHours.toFixed(2))
            })
            .eq('id', record.id)
            .select();

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get Today's Status
router.get('/status/:employeeId', async (req, res) => {
    const { employeeId } = req.params;
    const today = new Date().toISOString().split('T')[0];

    try {
        const { data, error } = await supabase
            .from('attendance')
            .select('*')
            .eq('employee_id', employeeId)
            .eq('date', today)
            .single();

        if (error && error.code !== 'PGRST116') throw error; // Ignore "row not found" error

        res.json(data || null);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get Attendance History
router.get('/history/:employeeId', async (req, res) => {
    const { employeeId } = req.params;

    try {
        const { data, error } = await supabase
            .from('attendance')
            .select('*')
            .eq('employee_id', employeeId)
            .order('date', { ascending: false })
            .limit(10);

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Apply Leave
router.post('/leave', async (req, res) => {
    const { employee_id, leave_type, start_date, end_date, reason } = req.body;

    try {
        const { data, error } = await supabase
            .from('leaves')
            .insert([
                {
                    employee_id,
                    leave_type,
                    start_date,
                    end_date,
                    reason
                }
            ])
            .select();

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get My Leaves
router.get('/leaves/:employeeId', async (req, res) => {
    const { employeeId } = req.params;
    try {
        const { data, error } = await supabase
            .from('leaves')
            .select('*')
            .eq('employee_id', employeeId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get All Leaves (for approval - Admin/Manager)
router.get('/all-leaves', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('leaves')
            .select('*, employees(first_name, last_name)')
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Approve/Reject Leave
router.put('/leave/:id', async (req, res) => {
    const { status, approved_by } = req.body;

    try {
        const { data, error } = await supabase
            .from('leaves')
            .update({ status, approved_by })
            .eq('id', req.params.id)
            .select();

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
