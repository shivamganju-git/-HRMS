const { supabase } = require('./lib/supabase');

const checkDb = async () => {
    console.log('Checking database connection and tables...');

    const { data, error } = await supabase.from('roles').select('*').limit(1);

    if (error) {
        console.error('❌ CRITICAL ERROR: Database check failed.');
        console.error('Error details:', error.message);
        if (error.message.includes('relation "public.roles" does not exist') || error.code === '42P01') {
            console.error('👉 CAUSE: The database tables have NOT been created yet.');
            console.error('👉 SOLUTION: You MUST run the SQL script in the Supabase Dashboard.');
        }
    } else {
        console.log('✅ Database tables appear to exist.');
        console.log('Roles found:', data);
    }
};

checkDb();
