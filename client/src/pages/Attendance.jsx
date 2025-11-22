import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { supabase } from '../lib/supabase';
import { Clock, Calendar, CheckCircle, XCircle } from 'lucide-react';

const Attendance = () => {
    const [user, setUser] = useState(null);
    const [employee, setEmployee] = useState(null);
    const [status, setStatus] = useState('clocked_out'); // clocked_in, clocked_out
    const [loading, setLoading] = useState(false);
    const [leaves, setLeaves] = useState([]);
    const [showLeaveModal, setShowLeaveModal] = useState(false);
    const [leaveData, setLeaveData] = useState({
        leave_type: 'sick',
        start_date: '',
        end_date: '',
        reason: ''
    });

    const apiUrl = import.meta.env.VITE_API_URL;

    const [attendanceHistory, setAttendanceHistory] = useState([]);

    useEffect(() => {
        const init = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
            if (user) {
                try {
                    // Fetch employee details via backend to bypass RLS
                    const { data: emp } = await axios.get(`${apiUrl}/employees/profile/${user.id}`);
                    setEmployee(emp);

                    if (emp) {
                        fetchLeaves(emp.id);
                        checkTodayStatus(emp.id);
                        fetchAttendanceHistory(emp.id);
                    }
                } catch (error) {
                    console.error('Error fetching employee profile:', error);
                }
            }
        };
        init();
    }, []);

    const checkTodayStatus = async (empId) => {
        try {
            const { data } = await axios.get(`${apiUrl}/attendance/status/${empId}`);
            if (data) {
                if (data.clock_out) {
                    setStatus('completed');
                } else {
                    setStatus('clocked_in');
                }
            } else {
                setStatus('clocked_out');
            }
        } catch (error) {
            console.error('Error checking status:', error);
        }
    };

    const fetchLeaves = async (empId) => {
        try {
            const { data } = await axios.get(`${apiUrl}/attendance/leaves/${empId}`);
            setLeaves(data || []);
        } catch (error) {
            console.error('Error fetching leaves:', error);
        }
    };

    const fetchAttendanceHistory = async (empId) => {
        try {
            const { data } = await axios.get(`${apiUrl}/attendance/history/${empId}`);
            setAttendanceHistory(data || []);
        } catch (error) {
            console.error('Error fetching history:', error);
        }
    };

    const formatTime = (isoString) => {
        if (!isoString) return '-';
        return new Date(isoString).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });
    };

    const handleClockIn = async () => {
        if (!employee) {
            alert('Employee profile not loaded. Please refresh.');
            return;
        }
        setLoading(true);
        try {
            await axios.post(`${apiUrl}/attendance/clock-in`, { employee_id: employee.id });
            setStatus('clocked_in');
            checkTodayStatus(employee.id);
            fetchAttendanceHistory(employee.id);
        } catch (error) {
            console.error('Clock in failed', error);
            alert(error.response?.data?.message || 'Clock in failed');
        } finally {
            setLoading(false);
        }
    };

    const handleClockOut = async () => {
        setLoading(true);
        try {
            await axios.post(`${apiUrl}/attendance/clock-out`, { employee_id: employee.id });
            setStatus('completed');
            checkTodayStatus(employee.id);
            fetchAttendanceHistory(employee.id);
        } catch (error) {
            console.error('Clock out failed', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLeaveSubmit = async (e) => {
        e.preventDefault();

        if (!employee) {
            alert('Employee profile not found. Please ensure you are logged in correctly.');
            return;
        }

        try {
            await axios.post(`${apiUrl}/attendance/leave`, {
                employee_id: employee.id,
                ...leaveData
            });
            setShowLeaveModal(false);
            fetchLeaves(employee.id);
            setLeaveData({ leave_type: 'sick', start_date: '', end_date: '', reason: '' });
            alert('Leave application submitted successfully');
        } catch (error) {
            console.error('Leave application failed', error);
            alert('Failed to apply for leave. Please try again.');
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Attendance & Leaves</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Clock In/Out Section */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Clock className="text-primary-600" />
                        Daily Attendance
                    </h2>
                    <div className="flex flex-col items-center justify-center py-8 space-y-4">
                        <div className="text-4xl font-bold text-gray-800">
                            {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="text-gray-500">{new Date().toDateString()}</div>

                        <div className="flex gap-4 mt-4">
                            {status === 'clocked_out' && (
                                <button
                                    onClick={handleClockIn}
                                    disabled={loading}
                                    className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white rounded-full font-semibold shadow-lg transition-transform active:scale-95"
                                >
                                    Clock In
                                </button>
                            )}
                            {status === 'clocked_in' && (
                                <button
                                    onClick={handleClockOut}
                                    disabled={loading}
                                    className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-full font-semibold shadow-lg transition-transform active:scale-95"
                                >
                                    Clock Out
                                </button>
                            )}
                            {status === 'completed' && (
                                <div className="text-green-600 font-medium flex items-center gap-2">
                                    <CheckCircle size={20} />
                                    Attendance Marked for Today
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Leave Application Section */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                            <Calendar className="text-orange-500" />
                            My Leaves
                        </h2>
                        <button
                            onClick={() => setShowLeaveModal(true)}
                            className="text-sm bg-orange-50 text-orange-600 px-3 py-1 rounded-lg font-medium hover:bg-orange-100"
                        >
                            Apply Leave
                        </button>
                    </div>

                    <div className="space-y-3 max-h-[300px] overflow-y-auto">
                        {leaves.length === 0 ? (
                            <p className="text-gray-500 text-center py-4">No leave history</p>
                        ) : leaves.map((leave) => (
                            <div key={leave.id} className="p-3 border rounded-lg flex justify-between items-center">
                                <div>
                                    <p className="font-medium text-gray-800 capitalize">{leave.leave_type} Leave</p>
                                    <p className="text-xs text-gray-500">{leave.start_date} to {leave.end_date}</p>
                                </div>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize
                  ${leave.status === 'approved' ? 'bg-green-50 text-green-600' :
                                        leave.status === 'rejected' ? 'bg-red-50 text-red-600' : 'bg-yellow-50 text-yellow-600'
                                    }`}>
                                    {leave.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Attendance History Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b">
                    <h2 className="text-lg font-semibold text-gray-800">Attendance History</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-600 font-medium">
                            <tr>
                                <th className="p-4">Date</th>
                                <th className="p-4">Clock In</th>
                                <th className="p-4">Clock Out</th>
                                <th className="p-4">Total Hours</th>
                                <th className="p-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {attendanceHistory.length === 0 ? (
                                <tr><td colSpan="5" className="p-4 text-center text-gray-500">No attendance records found</td></tr>
                            ) : attendanceHistory.map((record) => (
                                <tr key={record.id} className="hover:bg-gray-50">
                                    <td className="p-4 text-gray-800">{new Date(record.date).toLocaleDateString()}</td>
                                    <td className="p-4 text-gray-600">{formatTime(record.clock_in)}</td>
                                    <td className="p-4 text-gray-600">{formatTime(record.clock_out)}</td>
                                    <td className="p-4 text-gray-600">{record.total_hours ? `${record.total_hours} hrs` : '-'}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${record.status === 'present' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                                            }`}>
                                            {record.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Leave Modal */}
            {showLeaveModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">Apply for Leave</h2>
                        <form onSubmit={handleLeaveSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                                <select
                                    value={leaveData.leave_type}
                                    onChange={(e) => setLeaveData({ ...leaveData, leave_type: e.target.value })}
                                    className="w-full p-2 border rounded-lg"
                                >
                                    <option value="sick">Sick Leave</option>
                                    <option value="casual">Casual Leave</option>
                                    <option value="earned">Earned Leave</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                    <input
                                        type="date"
                                        value={leaveData.start_date}
                                        onChange={(e) => setLeaveData({ ...leaveData, start_date: e.target.value })}
                                        className="w-full p-2 border rounded-lg"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                                    <input
                                        type="date"
                                        value={leaveData.end_date}
                                        onChange={(e) => setLeaveData({ ...leaveData, end_date: e.target.value })}
                                        className="w-full p-2 border rounded-lg"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                                <textarea
                                    value={leaveData.reason}
                                    onChange={(e) => setLeaveData({ ...leaveData, reason: e.target.value })}
                                    className="w-full p-2 border rounded-lg"
                                    rows="3"
                                    required
                                ></textarea>
                            </div>
                            <div className="flex justify-end gap-3 mt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowLeaveModal(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                                >
                                    Submit Application
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Attendance;
