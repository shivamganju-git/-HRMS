import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { supabase } from '../lib/supabase';
import { IndianRupee, Download, FileText } from 'lucide-react';

const Payroll = () => {
    const [payroll, setPayroll] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);

    const apiUrl = import.meta.env.VITE_API_URL;

    useEffect(() => {
        const init = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
            if (user) {
                const { data: emp } = await supabase
                    .from('employees')
                    .select('id')
                    .eq('user_id', user.id)
                    .single();

                if (emp) {
                    fetchPayroll(emp.id);
                }
            }
        };
        init();
    }, []);

    const fetchPayroll = async (empId) => {
        try {
            const { data } = await axios.get(`${apiUrl}/payroll/${empId}`);
            setPayroll(data);
        } catch (error) {
            console.error('Error fetching payroll:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = (record) => {
        // In a real app, this would trigger a PDF download from the backend
        alert(`Downloading payslip for ${record.month}/${record.year}`);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Payroll & Salary</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Salary Summary Card */}
                <div className="bg-gradient-to-br from-primary-600 to-purple-700 rounded-xl p-6 text-white shadow-lg">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-white/20 rounded-lg">
                            <IndianRupee size={24} />
                        </div>
                        <div>
                            <p className="text-primary-100 text-sm">Net Salary (Last Month)</p>
                            <h3 className="text-2xl font-bold">
                                ₹{payroll[0]?.net_salary || '0.00'}
                            </h3>
                        </div>
                    </div>
                    <div className="space-y-2 text-sm text-primary-100">
                        <div className="flex justify-between">
                            <span>Basic Salary</span>
                            <span>₹{payroll[0]?.basic_salary || '0.00'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Deductions</span>
                            <span>-₹{payroll[0]?.deductions || '0.00'}</span>
                        </div>
                    </div>
                </div>

                {/* Payroll History */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-4 border-b">
                        <h2 className="font-semibold text-gray-800">Salary History</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-gray-600 font-medium">
                                <tr>
                                    <th className="p-4">Month/Year</th>
                                    <th className="p-4">Basic</th>
                                    <th className="p-4">Deductions</th>
                                    <th className="p-4">Net Salary</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Payslip</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr><td colSpan="6" className="p-4 text-center">Loading...</td></tr>
                                ) : payroll.length === 0 ? (
                                    <tr><td colSpan="6" className="p-4 text-center text-gray-500">No payroll records found</td></tr>
                                ) : payroll.map((record) => (
                                    <tr key={record.id} className="hover:bg-gray-50">
                                        <td className="p-4 font-medium text-gray-800">
                                            {new Date(record.year, record.month - 1).toLocaleString('default', { month: 'long' })} {record.year}
                                        </td>
                                        <td className="p-4">₹{record.basic_salary}</td>
                                        <td className="p-4 text-red-500">-₹{record.deductions}</td>
                                        <td className="p-4 text-green-600 font-medium">₹{record.net_salary}</td>
                                        <td className="p-4">
                                            <span className="px-2 py-1 bg-green-50 text-green-600 rounded-full text-xs font-medium capitalize">
                                                {record.status}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <button
                                                onClick={() => handleDownload(record)}
                                                className="text-primary-600 hover:text-primary-800 flex items-center gap-1 text-sm font-medium"
                                            >
                                                <Download size={16} />
                                                Download
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Payroll;
