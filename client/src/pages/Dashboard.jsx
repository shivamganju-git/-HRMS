import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Users, Clock, IndianRupee, CalendarCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';

const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
        <div>
            <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
            <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
            <Icon size={24} className="text-white" />
        </div>
    </div>
);

const Dashboard = () => {
    const [stats, setStats] = useState({
        employees: 0,
        presentToday: 0,
        pendingLeaves: 0,
        totalPayroll: 0
    });

    const apiUrl = import.meta.env.VITE_API_URL;

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await axios.get(`${apiUrl}/dashboard/stats`);
                setStats(data);
            } catch (error) {
                console.error('Error fetching stats:', error);
            }
        };

        fetchStats();
    }, []);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Employees"
                    value={stats.employees}
                    icon={Users}
                    color="bg-blue-500"
                />
                <StatCard
                    title="Present Today"
                    value={stats.presentToday}
                    icon={Clock}
                    color="bg-green-500"
                />
                <StatCard
                    title="Pending Leaves"
                    value={stats.pendingLeaves}
                    icon={CalendarCheck}
                    color="bg-orange-500"
                />
                <StatCard
                    title="Total Payroll (Monthly)"
                    value={`₹${stats.totalPayroll}`}
                    icon={IndianRupee}
                    color="bg-purple-500"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activities</h3>
                    <div className="text-gray-500 text-center py-8">
                        No recent activities
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Upcoming Holidays</h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span className="font-medium text-gray-700">New Year</span>
                            <span className="text-sm text-gray-500">Jan 1, 2026</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span className="font-medium text-gray-700">Labor Day</span>
                            <span className="text-sm text-gray-500">May 1, 2026</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
