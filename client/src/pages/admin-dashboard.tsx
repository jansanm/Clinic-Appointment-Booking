import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { bookingsApi } from "@/lib/api";
import { getAuthState, clearAuthState } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CalendarCheck, Clock, Users, CalendarPlus, User, LogOut } from "lucide-react";
import { useLocation } from "wouter";
import type { BookingWithDetails } from "@shared/schema";

export default function AdminDashboard() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { user } = getAuthState();

  const {
    data: allBookings = [],
    isLoading: bookingsLoading,
  } = useQuery({
    queryKey: ["/api/all-bookings"],
    queryFn: bookingsApi.getAllBookings,
  });

  const handleLogout = () => {
    clearAuthState();
    navigate("/auth");
    toast({ title: "Logged out successfully" });
  };

  const formatTime = (dateString: string | Date) => {
    return format(new Date(dateString), "h:mm a");
  };

  const formatDate = (dateString: string | Date) => {
    return format(new Date(dateString), "MMM d, yyyy");
  };

  const formatDateTime = (dateString: string | Date) => {
    return format(new Date(dateString), "MMM d, yyyy h:mm a");
  };

  // Calculate stats
  const stats = {
    totalBookings: allBookings.length,
    todayBookings: allBookings.filter((booking: BookingWithDetails) => {
      const bookingDate = new Date(booking.slot.startAt);
      const today = new Date();
      return bookingDate.toDateString() === today.toDateString();
    }).length,
    activePatients: new Set(allBookings.map((booking: BookingWithDetails) => booking.user.id)).size,
    availableSlots: 0, // This would need to be calculated from available slots API
  };

  const getStatusBadge = (booking: BookingWithDetails) => {
    const now = new Date();
    const slotStart = new Date(booking.slot.startAt);
    const slotEnd = new Date(booking.slot.endAt);
    
    if (slotEnd < now) {
      return <Badge variant="secondary">Completed</Badge>;
    } else if (slotStart > now) {
      return <Badge className="bg-blue-100 text-blue-800">Upcoming</Badge>;
    } else {
      return <Badge className="bg-green-100 text-green-800">Confirmed</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <CalendarCheck className="text-2xl text-primary mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">MediBook</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">Welcome, {user?.name}</span>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-1" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage all clinic appointments and bookings</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500">Total Bookings</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.totalBookings}</p>
                </div>
                <div className="flex-shrink-0">
                  <CalendarCheck className="h-8 w-8 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500">Today's Appointments</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.todayBookings}</p>
                </div>
                <div className="flex-shrink-0">
                  <Clock className="h-8 w-8 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500">Active Patients</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.activePatients}</p>
                </div>
                <div className="flex-shrink-0">
                  <Users className="h-8 w-8 text-purple-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500">Available Slots</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.availableSlots}</p>
                </div>
                <div className="flex-shrink-0">
                  <CalendarPlus className="h-8 w-8 text-amber-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* All Bookings Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Appointments</CardTitle>
          </CardHeader>
          <CardContent>
            {bookingsLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-gray-500">Loading bookings...</p>
                </div>
              </div>
            ) : allBookings.length === 0 ? (
              <div className="text-center py-12">
                <CalendarCheck className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No bookings found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Date & Time</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Booked At</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allBookings.map((booking: BookingWithDetails) => (
                      <TableRow key={booking.id}>
                        <TableCell>
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                                <User className="h-5 w-5 text-gray-600" />
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{booking.user.name}</div>
                              <div className="text-sm text-gray-500">{booking.user.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm text-gray-900">{formatDate(booking.slot.startAt)}</div>
                          <div className="text-sm text-gray-500">
                            {formatTime(booking.slot.startAt)} - {formatTime(booking.slot.endAt)}
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(booking)}
                        </TableCell>
                        <TableCell className="text-sm text-gray-500">
                          {formatDateTime(booking.createdAt)}
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button variant="ghost" size="sm" className="text-primary hover:text-primary">
                              View
                            </Button>
                            <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-800">
                              Cancel
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
