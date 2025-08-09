import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format, startOfDay, endOfDay, addDays } from "date-fns";
import { slotsApi, bookingsApi } from "@/lib/api";
import { getAuthState, clearAuthState } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CalendarCheck, ChevronLeft, ChevronRight, Clock, User, LogOut } from "lucide-react";
import { useLocation } from "wouter";
import type { Slot, BookingWithDetails } from "@shared/schema";

export default function PatientDashboard() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [activeTab, setActiveTab] = useState<"slots" | "bookings">("slots");
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { user } = getAuthState();

  // Generate date range for current week
  const fromDate = startOfDay(currentDate);
  const toDate = endOfDay(addDays(currentDate, 6));

  const {
    data: availableSlots = [],
    isLoading: slotsLoading,
    refetch: refetchSlots
  } = useQuery({
    queryKey: ["/api/slots", format(fromDate, "yyyy-MM-dd"), format(toDate, "yyyy-MM-dd")],
    queryFn: () => slotsApi.getAvailableSlots(
      format(fromDate, "yyyy-MM-dd"),
      format(toDate, "yyyy-MM-dd")
    ),
  });

  const {
    data: myBookings = [],
    isLoading: bookingsLoading,
  } = useQuery({
    queryKey: ["/api/my-bookings"],
    queryFn: bookingsApi.getMyBookings,
    enabled: activeTab === "bookings",
  });

  const bookSlotMutation = useMutation({
    mutationFn: slotsApi.bookSlot,
    onSuccess: () => {
      toast({ title: "Appointment booked successfully!" });
      setSelectedSlot(null);
      refetchSlots();
      queryClient.invalidateQueries({ queryKey: ["/api/my-bookings"] });
      setActiveTab("bookings");
    },
    onError: (error: any) => {
      toast({
        title: "Booking failed",
        description: error?.error?.message || "This slot may already be taken",
        variant: "destructive",
      });
    },
  });

  // Group slots by date
  const slotsByDate = useMemo(() => {
    const grouped: Record<string, Slot[]> = {};
    availableSlots.forEach((slot: Slot) => {
      const date = format(new Date(slot.startAt), "yyyy-MM-dd");
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(slot);
    });
    return grouped;
  }, [availableSlots]);

  const handleLogout = () => {
    clearAuthState();
    navigate("/auth");
    toast({ title: "Logged out successfully" });
  };

  const handlePrevDay = () => {
    setCurrentDate(prev => addDays(prev, -1));
  };

  const handleNextDay = () => {
    setCurrentDate(prev => addDays(prev, 1));
  };

  const confirmBooking = () => {
    if (selectedSlot) {
      bookSlotMutation.mutate(selectedSlot.id);
    }
  };

  const formatTime = (dateString: string | Date) => {
    return format(new Date(dateString), "h:mm a");
  };

  const formatDate = (dateString: string | Date) => {
    return format(new Date(dateString), "MMM d, yyyy");
  };

  const currentDateSlots = slotsByDate[format(currentDate, "yyyy-MM-dd")] || [];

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
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">Book Appointment</h1>
          <p className="text-gray-600">Select an available time slot for your appointment</p>
        </div>

        {/* Dashboard Navigation */}
        <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
          <Button
            variant={activeTab === "slots" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("slots")}
            className={activeTab === "slots" ? "bg-white shadow-sm text-gray-900" : "text-gray-700 hover:text-gray-900"}
          >
            Available Slots
          </Button>
          <Button
            variant={activeTab === "bookings" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("bookings")}
            className={activeTab === "bookings" ? "bg-white shadow-sm text-gray-900" : "text-gray-700 hover:text-gray-900"}
          >
            My Bookings
          </Button>
        </div>

        {activeTab === "slots" && (
          <div>
            {/* Date Filter */}
            <Card className="mb-6">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Select Date</h3>
                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="icon" onClick={handlePrevDay}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm font-medium text-gray-900 min-w-32 text-center">
                      {format(currentDate, "EEEE, MMM d")}
                    </span>
                    <Button variant="ghost" size="icon" onClick={handleNextDay}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Time Slots Grid */}
            <Card>
              <CardHeader>
                <CardTitle className="text-gray-900">Available Time Slots</CardTitle>
              </CardHeader>
              <CardContent>
                {slotsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                      <p className="text-gray-500">Loading slots...</p>
                    </div>
                  </div>
                ) : currentDateSlots.length === 0 ? (
                  <div className="text-center py-12">
                    <Clock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No available slots for this date</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {currentDateSlots.map((slot) => (
                      <Button
                        key={slot.id}
                        variant="outline"
                        className="p-3 h-auto flex-col hover:border-primary hover:text-primary text-gray-900"
                        onClick={() => setSelectedSlot(slot)}
                      >
                        <span className="text-gray-900">{formatTime(slot.startAt)}</span>
                      </Button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "bookings" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-gray-900">My Appointments</CardTitle>
            </CardHeader>
            <CardContent>
              {bookingsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-gray-500">Loading bookings...</p>
                  </div>
                </div>
              ) : myBookings.length === 0 ? (
                <div className="text-center py-12">
                  <CalendarCheck className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">No appointments booked yet</p>
                  <Button onClick={() => setActiveTab("slots")} className="text-white">
                    Book your first appointment
                  </Button>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {myBookings.map((booking: BookingWithDetails) => (
                    <div key={booking.id} className="py-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {formatDate(booking.slot.startAt)}
                          </p>
                          <p className="text-sm text-gray-500">
                            {formatTime(booking.slot.startAt)} - {formatTime(booking.slot.endAt)}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="inline-flex px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                            Confirmed
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Booking Confirmation Modal */}
      <Dialog open={!!selectedSlot} onOpenChange={() => setSelectedSlot(null)}>
        <DialogContent>
          <DialogHeader className="text-center">
            <DialogTitle className="flex flex-col items-center space-y-2 text-gray-900">
              <CalendarCheck className="h-8 w-8 text-green-500" />
              Confirm Appointment
            </DialogTitle>
            <DialogDescription>
              Please confirm your appointment details
            </DialogDescription>
          </DialogHeader>
          
          {selectedSlot && (
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Date:</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatDate(selectedSlot.startAt)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Time:</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatTime(selectedSlot.startAt)} - {formatTime(selectedSlot.endAt)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Duration:</span>
                <span className="text-sm font-medium text-gray-900">30 minutes</span>
              </div>
            </div>
          )}

          <DialogFooter className="flex space-x-3">
            <Button variant="outline" onClick={() => setSelectedSlot(null)} className="text-gray-900">
              Cancel
            </Button>
            <Button 
              onClick={confirmBooking}
              disabled={bookSlotMutation.isPending}
              className="text-white"
            >
              {bookSlotMutation.isPending ? "Booking..." : "Confirm Booking"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
