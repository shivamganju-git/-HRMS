const { supabase } = require('./lib/supabase');

const seedAdmin = async () => {
    const email = 'admin@company.com';
    const password = 'password123';
    const firstName = 'System';
    const lastName = 'Admin';

    console.log(`Attempting to create admin user: ${email}`);

    try {
        // 1. Create user in Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email,
            password,
            email_confirm: true
        });

        let userId;

        if (authError) {
            if (authError.message.includes('already registered') || authError.status === 422) {
                console.log('User already exists, fetching user ID...');
                const { data: existingUser, error: fetchError } = await supabase
                    .from('users') // This won't work for auth.users, need to use listUsers or just sign in. 
                // Actually, we can't easily query auth.users from client unless we use listUsers with service key.
                // Better approach: use listUsers to find by email.

                const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
                const user = users.find(u => u.email === email);

                if (user) {
                    userId = user.id;
                    console.log('Found existing user ID:', userId);
                } else {
                    console.error('Could not find existing user:', listError);
                    return;
                }
            } else {
                console.error('Error creating auth user:', authError.message);
                return;
            }
        } else {
            userId = authData.user.id;
            console.log('Auth user created:', userId);
        }

        // 2. Get Admin Role ID
        const { data: roleData, error: roleError } = await supabase
            .from('roles')
            .select('id')
            .eq('name', 'admin')
            .single();

        if (roleError) {
            console.error('Error fetching admin role:', roleError.message);
            return;
        }

        // 3. Create Employee Record
        const { data: empData, error: empError } = await supabase
            .from('employees')
            .insert([
                {
                    user_id: userId,
                    first_name: firstName,
                    last_name: lastName,
                    email,
                    role_id: roleData.id,
                    joining_date: new Date().toISOString().split('T')[0]
                }
            ]);

        if (empError) {
            console.error('Error creating employee record:', empError.message);
            return;
        }

        console.log('Admin employee record created successfully!');
        console.log('-------------------------------------------');
        console.log('Login Credentials:');
        console.log(`Email: ${email}`);
        console.log(`Password: ${password}`);
        console.log('-------------------------------------------');

    } catch (error) {
        console.error('Unexpected error:', error.message);
    }
};

seedAdmin();
