import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import axios from 'axios';

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        role: 'employee',
        department_id: '',
        salary: ''
    });

    const apiUrl = import.meta.env.VITE_API_URL;

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const { data } = await axios.get(`${apiUrl}/employees`);
            setEmployees(data);
        } catch (error) {
            console.error('Error fetching employees:', error);
        } finally {
            setLoading(false);
        }
    };

    const [isEditing, setIsEditing] = useState(false);
    const [currentEmployeeId, setCurrentEmployeeId] = useState(null);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleEdit = (employee) => {
        setFormData({
            first_name: employee.first_name,
            last_name: employee.last_name,
            email: employee.email,
            phone: employee.phone || '',
            role: employee.roles?.name || 'employee', // Simplified for demo
            department_id: employee.department_id || '',
            salary: employee.salary || ''
        });
        setCurrentEmployeeId(employee.id);
        setIsEditing(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this employee?')) {
            try {
                await axios.delete(`${apiUrl}/employees/${id}`);
                fetchEmployees();
            } catch (error) {
                console.error('Error deleting employee:', error);
                alert('Failed to delete employee');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await axios.put(`${apiUrl}/employees/${currentEmployeeId}`, formData);
                alert('Employee updated successfully');
            } else {
                // In a real app, we'd use the auth/register endpoint to create the user in Auth + DB
                // For this demo, we'll assume the auth endpoint handles it
                await axios.post(`${apiUrl}/auth/register`, {
                    ...formData,
                    password: 'password123' // Default password for new employees
                });
                alert('Employee added successfully');
            }

            setShowModal(false);
            fetchEmployees();
            resetForm();
        } catch (error) {
            console.error('Error saving employee:', error);
            const errorMessage = error.response?.data?.error || error.message;
            alert(`Failed to save employee: ${errorMessage}`);
        }
    };

    const resetForm = () => {
        setFormData({
            first_name: '',
            last_name: '',
            email: '',
            phone: '',
            role: 'employee',
            department_id: '',
            salary: ''
        });
        setIsEditing(false);
        setCurrentEmployeeId(null);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Employees</h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                    <Plus size={20} />
                    Add Employee
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b flex items-center gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search employees..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-600 font-medium">
                            <tr>
                                <th className="p-4">Name</th>
                                <th className="p-4">Role</th>
                                <th className="p-4">Department</th>
                                <th className="p-4">Email</th>
                                <th className="p-4">Joining Date</th>
                                <th className="p-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="6" className="p-4 text-center">Loading...</td></tr>
                            ) : employees.map((emp) => (
                                <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-4 font-medium text-gray-800">
                                        {emp.first_name} {emp.last_name}
                                    </td>
                                    <td className="p-4">
                                        <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-medium uppercase">
                                            {emp.roles?.name || 'N/A'}
                                        </span>
                                    </td>
                                    <td className="p-4 text-gray-600">{emp.departments?.name || '-'}</td>
                                    <td className="p-4 text-gray-600">{emp.email}</td>
                                    <td className="p-4 text-gray-600">{emp.joining_date}</td>
                                    <td className="p-4 flex gap-2">
                                        <button onClick={() => handleEdit(emp)} className="p-1 hover:bg-gray-200 rounded text-gray-500"><Edit size={18} /></button>
                                        <button onClick={() => handleDelete(emp.id)} className="p-1 hover:bg-red-50 rounded text-red-500"><Trash2 size={18} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Employee Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-lg">
                        <h2 className="text-xl font-bold mb-4">{isEditing ? 'Edit Employee' : 'Add New Employee'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <input
                                    name="first_name"
                                    placeholder="First Name"
                                    value={formData.first_name}
                                    onChange={handleInputChange}
                                    className="p-2 border rounded-lg w-full"
                                    required
                                />
                                <input
                                    name="last_name"
                                    placeholder="Last Name"
                                    value={formData.last_name}
                                    onChange={handleInputChange}
                                    className="p-2 border rounded-lg w-full"
                                    required
                                />
                            </div>
                            <input
                                name="email"
                                type="email"
                                placeholder="Email"
                                value={formData.email}
                                onChange={handleInputChange}
                                className="p-2 border rounded-lg w-full"
                                required
                                disabled={isEditing} // Disable email editing for simplicity
                            />
                            <input
                                name="phone"
                                placeholder="Phone"
                                value={formData.phone}
                                onChange={handleInputChange}
                                className="p-2 border rounded-lg w-full"
                            />
                            <div className="grid grid-cols-2 gap-4">
                                <select
                                    name="role"
                                    value={formData.role}
                                    onChange={handleInputChange}
                                    className="p-2 border rounded-lg w-full"
                                >
                                    <option value="employee">Employee</option>
                                    <option value="manager">Manager</option>
                                    <option value="hr">HR</option>
                                    <option value="admin">Admin</option>
                                </select>
                                <input
                                    name="salary"
                                    type="number"
                                    placeholder="Salary"
                                    value={formData.salary}
                                    onChange={handleInputChange}
                                    className="p-2 border rounded-lg w-full"
                                />
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => { setShowModal(false); resetForm(); }}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                                >
                                    {isEditing ? 'Update Employee' : 'Save Employee'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Employees;
