import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const ManageTickets = () => {
    const [events, setEvents] = useState([]);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [loading, setLoading] = useState(false);
    const [registrations, setRegistrations] = useState([]);

    useEffect(() => {
        fetchEvents();
    }, []);

    useEffect(() => {
        if (selectedEvent) {
            fetchRegistrations(selectedEvent.id);
        }
    }, [selectedEvent]);

    const fetchEvents = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/admin/events');
            setEvents(response.data);
        } catch (error) {
            toast.error('Failed to fetch events');
        }
    };

    const fetchRegistrations = async (eventId) => {
        try {
            const response = await axios.get(`http://localhost:8080/api/admin/events/${eventId}/registrations`);
            setRegistrations(response.data);
        } catch (error) {
            toast.error('Failed to fetch registrations');
        }
    };

    const handleReleaseTicket = async (userEmail) => {
        try {
            setLoading(true);
            await axios.post('http://localhost:8080/api/admin/tickets/release', {
                eventId: selectedEvent.id,
                userEmail: userEmail,
                ticketType: 'REGULAR'
            });
            toast.success('Ticket released successfully');
        } catch (error) {
            toast.error('Failed to release ticket');
        } finally {
            setLoading(false);
        }
    };

    const handleReleaseAllTickets = async () => {
        try {
            setLoading(true);
            const tickets = registrations.map(reg => ({
                eventId: selectedEvent.id,
                userEmail: reg.userEmail,
                ticketType: 'REGULAR'
            }));

            await axios.post('http://localhost:8080/api/admin/tickets/release-bulk', tickets);
            toast.success('All tickets released successfully');
        } catch (error) {
            toast.error('Failed to release tickets');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto p-4">
            <h2 className="text-2xl font-bold mb-4">Manage Tickets</h2>
            
            {/* Event Selection */}
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Select Event</label>
                <select 
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    onChange={(e) => setSelectedEvent(events[e.target.value])}
                    disabled={loading}
                >
                    <option value="">Choose an event...</option>
                    {events.map((event, index) => (
                        <option key={index} value={index}>
                            {event.name} - {event.date}
                        </option>
                    ))}
                </select>
            </div>

            {selectedEvent && (
                <>
                    {/* Release All Tickets Button */}
                    <button
                        className="w-full bg-green-600 text-white p-2 rounded-md hover:bg-green-700 disabled:bg-gray-400"
                        onClick={handleReleaseAllTickets}
                        disabled={loading || registrations.length === 0}
                    >
                        {loading ? 'Processing...' : `Release All Tickets (${registrations.length})`}
                    </button>

                    {/* Registrations List */}
                    <div className="mt-6">
                        <h3 className="text-lg font-semibold mb-2">Registered Users</h3>
                        <div className="bg-white shadow overflow-hidden sm:rounded-md">
                            {registrations.map((reg, index) => (
                                <div key={index} className="px-4 py-4 sm:px-6 border-b border-gray-200">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium text-indigo-600 truncate">{reg.userName}</p>
                                            <p className="text-sm text-gray-500">{reg.userEmail}</p>
                                        </div>
                                        <button
                                            className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 disabled:bg-gray-400"
                                            onClick={() => handleReleaseTicket(reg.userEmail)}
                                            disabled={loading}
                                        >
                                            {loading ? 'Processing...' : 'Release Ticket'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {registrations.length === 0 && (
                                <p className="text-center py-4 text-gray-500">No registrations found</p>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default ManageTickets;