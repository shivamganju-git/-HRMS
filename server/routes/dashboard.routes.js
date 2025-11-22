const express = require('express');
const router = express.Router();
const { supabase } = require('../lib/supabase');

router.get('/stats', async (req, res) => {
    try {
        // 1. Total Employees
        const { count: empCount, error: empError } = await supabase
            .from('employees')
            .select('*', { count: 'exact', head: true });

        if (empError) throw empError;

        // 2. Present Today
        const today = new Date().toISOString().split('T')[0];
        const { count: presentCount, error: attError } = await supabase
            .from('attendance')
            .select('*', { count: 'exact', head: true })
            .eq('date', today)
            .eq('status', 'present');

        if (attError) throw attError;

        // 3. Pending Leaves
        const { count: leaveCount, error: leaveError } = await supabase
            .from('leaves')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'pending');

        if (leaveError) throw leaveError;

        // 4. Total Payroll (Monthly) - Sum of net_salary for current month
        const currentMonth = new Date().getMonth() + 1;
        const currentYear = new Date().getFullYear();

        const { data: payrollData, error: payrollError } = await supabase
            .from('payroll')
            .select('net_salary')
            .eq('month', currentMonth)
            .eq('year', currentYear);

        if (payrollError) throw payrollError;

        const totalPayroll = payrollData.reduce((sum, record) => sum + (record.net_salary || 0), 0);

        res.json({
            employees: empCount || 0,
            presentToday: presentCount || 0,
            pendingLeaves: leaveCount || 0,
            totalPayroll: totalPayroll || 0
        });

    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
