const { supabase } = require('./lib/supabase');

const listEmployees = async () => {
    const { data, error } = await supabase
        .from('employees')
        .select('*');

    if (error) {
        console.error('Error:', error.message);
    } else {
        console.log('Employees found:', data.length);
        console.table(data.map(e => ({ id: e.id, name: e.first_name + ' ' + e.last_name, email: e.email })));
    }
};

listEmployees();
