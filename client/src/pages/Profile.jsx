import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { supabase } from '../lib/supabase';
import { User, Mail, Phone, Briefcase, Calendar } from 'lucide-react';


const Profile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({});

    const apiUrl = import.meta.env.VITE_API_URL;

    useEffect(() => {
        const fetchProfile = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                try {
                    console.log('Fetching profile for user:', user.id);
                    const { data } = await axios.get(`${apiUrl}/employees/profile/${user.id}`);
                    console.log('Profile data:', data);
                    setProfile(data);
                } catch (error) {
                    console.error('Error fetching profile:', error);
                }
            }
            setLoading(false);
        };
        fetchProfile();
    }, []);

    const handleEditClick = () => {
        setFormData({
            first_name: profile.first_name,
            last_name: profile.last_name,
            phone: profile.phone
        });
        setIsEditing(true);
    };

    const handleCancelClick = () => {
        setIsEditing(false);
        setFormData({});
    };

    const handleSaveClick = async () => {
        try {
            await axios.put(`${apiUrl}/employees/${profile.id}`, formData);
            setProfile({ ...profile, ...formData });
            setIsEditing(false);
            alert('Profile updated successfully!');
        } catch (error) {
            console.error('Error updating profile:', error);
            alert('Failed to update profile.');
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    if (loading) return <div className="p-6">Loading profile...</div>;
    if (!profile) return <div className="p-6">Profile not found</div>;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="h-32 bg-gradient-to-r from-primary-500 to-purple-600"></div>
                <div className="px-6 pb-6">
                    <div className="flex justify-between items-center mt-6 mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-24 h-24 bg-white rounded-full p-1 shadow-lg">
                                <div className="w-full h-full bg-gray-200 rounded-full flex items-center justify-center text-gray-500">
                                    <User size={40} />
                                </div>
                            </div>
                            <div>
                                {isEditing ? (
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            name="first_name"
                                            value={formData.first_name}
                                            onChange={handleChange}
                                            className="border rounded p-1 w-32"
                                            placeholder="First Name"
                                        />
                                        <input
                                            type="text"
                                            name="last_name"
                                            value={formData.last_name}
                                            onChange={handleChange}
                                            className="border rounded p-1 w-32"
                                            placeholder="Last Name"
                                        />
                                    </div>
                                ) : (
                                    <h2 className="text-2xl font-bold text-gray-800">
                                        {profile.first_name} {profile.last_name}
                                    </h2>
                                )}
                                <p className="text-gray-500 capitalize">{profile.roles?.name} • {profile.departments?.name}</p>
                            </div>
                        </div>
                        <div>
                            {isEditing ? (
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleSaveClick}
                                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                                    >
                                        Save
                                    </button>
                                    <button
                                        onClick={handleCancelClick}
                                        className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={handleEditClick}
                                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                                >
                                    Edit Profile
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <h3 className="font-semibold text-gray-800 border-b pb-2">Contact Information</h3>
                            <div className="flex items-center gap-3 text-gray-600">
                                <Mail size={20} className="text-gray-400" />
                                <span className="text-gray-400 cursor-not-allowed" title="Email cannot be changed">{profile.email}</span>
                            </div>
                            <div className="flex items-center gap-3 text-gray-600">
                                <Phone size={20} className="text-gray-400" />
                                {isEditing ? (
                                    <input
                                        type="text"
                                        name="phone"
                                        value={formData.phone || ''}
                                        onChange={handleChange}
                                        className="border rounded p-1 flex-1"
                                        placeholder="Phone Number"
                                    />
                                ) : (
                                    <span>{profile.phone || 'Not provided'}</span>
                                )}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="font-semibold text-gray-800 border-b pb-2">Employment Details</h3>
                            <div className="flex items-center gap-3 text-gray-600">
                                <Briefcase size={20} className="text-gray-400" />
                                <span className="capitalize">{profile.roles?.name}</span>
                            </div>
                            <div className="flex items-center gap-3 text-gray-600">
                                <Calendar size={20} className="text-gray-400" />
                                <span>Joined {new Date(profile.joining_date).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
