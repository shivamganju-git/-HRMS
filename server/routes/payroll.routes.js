const express = require('express');
const router = express.Router();
const { supabase } = require('../lib/supabase');

// Generate Payroll for an Employee
router.post('/generate', async (req, res) => {
    const { employee_id, month, year } = req.body;

    try {
        // 1. Get Employee Salary Details
        const { data: employee, error: empError } = await supabase
            .from('employees')
            .select('salary')
            .eq('id', employee_id)
            .single();

        if (empError) throw empError;

        // 2. Calculate Deductions (Simplified logic: 10% tax + leave deductions)
        // In a real app, fetch leave days and calculate deduction
        const basic_salary = employee.salary;
        const tax = basic_salary * 0.10;
        const deductions = tax; // Add more logic here
        const net_salary = basic_salary - deductions;

        // 3. Insert Payroll Record
        const { data, error } = await supabase
            .from('payroll')
            .insert([
                {
                    employee_id,
                    month,
                    year,
                    basic_salary,
                    deductions,
                    net_salary,
                    status: 'pending'
                }
            ])
            .select();

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get Payroll History
router.get('/:employee_id', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('payroll')
            .select('*')
            .eq('employee_id', req.params.employee_id)
            .order('year', { ascending: false })
            .order('month', { ascending: false });

        if (error) throw error;
        res.json(data);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
