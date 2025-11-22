const express = require('express');
const router = express.Router();
const { supabase } = require('../lib/supabase');

// Register User (Admin only or public depending on requirement, here public for initial setup)
router.post('/register', async (req, res) => {
    const { email, password, first_name, last_name, role, department_id } = req.body;

    try {
        // 1. Create user in Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email,
            password,
            email_confirm: false // User must verify email
        });

        let userId;

        if (authError) {
            if (authError.message.includes('already registered') || authError.status === 422) {
                // Try to find the user by email if they already exist
                // Note: listUsers requires service_role key which we have in backend
                const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
                const existingUser = users?.find(u => u.email === email);

                if (existingUser) {
                    userId = existingUser.id;
                    // Optional: Resend verification if not confirmed
                    if (!existingUser.email_confirmed_at) {
                        await supabase.auth.resend({ type: 'signup', email });
                    }
                } else {
                    throw authError;
                }
            } else {
                throw authError;
            }
        } else {
            userId = authData.user.id;
            // Send Verification Email
            const { error: resendError } = await supabase.auth.resend({
                type: 'signup',
                email: email
            });
            if (resendError) console.error('Error sending verification email:', resendError);
        }

        // 2. Get Role ID
        const { data: roleData, error: roleError } = await supabase
            .from('roles')
            .select('id')
            .eq('name', role || 'employee')
            .single();

        if (roleError) throw roleError;

        // 3. Create Employee Record
        const { data: empData, error: empError } = await supabase
            .from('employees')
            .insert([
                {
                    user_id: userId,
                    first_name,
                    last_name,
                    email,
                    role_id: roleData.id,
                    department_id: department_id || null,
                    joining_date: new Date().toISOString().split('T')[0]
                }
            ]);

        if (empError) throw empError;

        res.status(201).json({ message: 'User created successfully', user: authData.user });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Login User
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        // Fetch employee details with role
        const { data: empData, error: empError } = await supabase
            .from('employees')
            .select('*, roles(name)')
            .eq('user_id', data.user.id)
            .single();

        if (empError) throw empError;

        res.json({ session: data.session, user: empData });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
