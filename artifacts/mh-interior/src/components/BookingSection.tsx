import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import { CalendarIcon, CheckCircle2, Loader2 } from 'lucide-react';
import { useGetAvailableSlots, useCreateBooking } from '@workspace/api-client-react';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  email: z.string().email("Valid email is required"),
  service: z.string().min(1, "Service is required"),
  preferredDate: z.date({ required_error: "Date is required" }),
  timeSlot: z.string().min(1, "Time slot is required"),
  budgetRange: z.string().min(1, "Budget is required"),
  projectLocation: z.string().min(2, "Location is required"),
  message: z.string().optional(),
});

export const BookingSection: React.FC = () => {
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      service: "",
      timeSlot: "",
      budgetRange: "",
      projectLocation: "",
      message: "",
    },
  });

  const selectedDate = form.watch('preferredDate');
  const dateStr = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '';

  const { data: timeSlots, isLoading: isLoadingSlots } = useGetAvailableSlots(
    { date: dateStr },
    { query: { enabled: !!dateStr } }
  );

  const createBooking = useCreateBooking();

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await createBooking.mutateAsync({
        data: {
          ...values,
          preferredDate: format(values.preferredDate, 'yyyy-MM-dd'),
        }
      });
      setIsSuccess(true);
    } catch (error) {
      console.error("Booking failed", error);
    }
  };

  return (
    <section id="booking" className="py-24 bg-background relative">
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] pointer-events-none -translate-y-1/2 -translate-x-1/2" />
      
      <div className="container mx-auto px-4 md:px-8 relative z-10">
        <div className="max-w-4xl mx-auto">
          
          <div className="text-center mb-16">
            <motion.h2 
              className="font-serif text-3xl md:text-5xl font-bold mb-4 text-foreground"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              Book a Consultation
            </motion.h2>
            <motion.div 
              className="w-20 h-1 bg-primary mx-auto mb-6"
              initial={{ width: 0 }}
              whileInView={{ width: 80 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            />
            <p className="font-sans text-foreground/70 font-light text-lg">
              Take the first step towards your dream space. Schedule a complimentary design discussion with our experts.
            </p>
          </div>

          <div className="bg-card border border-border p-8 md:p-12 shadow-2xl relative overflow-hidden">
            <AnimatePresence mode="wait">
              {isSuccess ? (
                <motion.div 
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center text-center py-20"
                >
                  <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 className="w-10 h-10 text-primary" />
                  </div>
                  <h3 className="font-serif text-3xl font-bold text-foreground mb-4">Request Received</h3>
                  <p className="font-sans text-foreground/70 mb-8 max-w-md mx-auto">
                    Thank you for choosing MH Interior Design. Our team will contact you shortly to confirm your consultation.
                  </p>
                  <Button 
                    variant="outline" 
                    className="border-primary text-primary hover:bg-primary hover:text-primary-foreground rounded-none"
                    onClick={() => {
                      form.reset();
                      setIsSuccess(false);
                    }}
                  >
                    Book Another Consultation
                  </Button>
                </motion.div>
              ) : (
                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8" data-testid="booking-form">
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="fullName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="font-sans uppercase tracking-wider text-xs text-foreground/70">Full Name</FormLabel>
                              <FormControl>
                                <Input placeholder="John Doe" className="bg-background border-border rounded-none focus-visible:ring-primary" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="font-sans uppercase tracking-wider text-xs text-foreground/70">Phone Number</FormLabel>
                              <FormControl>
                                <Input placeholder="+91 98765 43210" className="bg-background border-border rounded-none focus-visible:ring-primary" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="font-sans uppercase tracking-wider text-xs text-foreground/70">Email Address</FormLabel>
                              <FormControl>
                                <Input placeholder="john@example.com" className="bg-background border-border rounded-none focus-visible:ring-primary" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="service"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="font-sans uppercase tracking-wider text-xs text-foreground/70">Service Required</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="bg-background border-border rounded-none focus:ring-primary">
                                    <SelectValue placeholder="Select a service" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-card border-border">
                                  <SelectItem value="residential">Residential Interior</SelectItem>
                                  <SelectItem value="commercial">Commercial Interior</SelectItem>
                                  <SelectItem value="kitchen">Modular Kitchen</SelectItem>
                                  <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="preferredDate"
                          render={({ field }) => (
                            <FormItem className="flex flex-col">
                              <FormLabel className="font-sans uppercase tracking-wider text-xs text-foreground/70 mt-[4px]">Preferred Date</FormLabel>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant={"outline"}
                                      className={cn(
                                        "w-full pl-3 text-left font-normal bg-background border-border rounded-none hover:bg-background/80 hover:text-foreground",
                                        !field.value && "text-muted-foreground"
                                      )}
                                    >
                                      {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0 bg-card border-border" align="start">
                                  <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                                    initialFocus
                                  />
                                </PopoverContent>
                              </Popover>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="timeSlot"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="font-sans uppercase tracking-wider text-xs text-foreground/70">Time Slot</FormLabel>
                              <div className="grid grid-cols-3 gap-2">
                                {!selectedDate ? (
                                  <div className="col-span-3 text-sm text-foreground/50 py-2">Please select a date first</div>
                                ) : isLoadingSlots ? (
                                  <div className="col-span-3 text-sm text-primary py-2 flex items-center gap-2">
                                    <Loader2 size={14} className="animate-spin" /> Loading slots...
                                  </div>
                                ) : timeSlots && timeSlots.length > 0 ? (
                                  timeSlots.map((slot) => (
                                    <button
                                      type="button"
                                      key={slot.time}
                                      disabled={!slot.available}
                                      onClick={() => field.onChange(slot.time)}
                                      className={cn(
                                        "py-2 px-3 text-sm border font-sans transition-all text-center",
                                        field.value === slot.time 
                                          ? "border-primary bg-primary text-primary-foreground" 
                                          : "border-border bg-background text-foreground/80 hover:border-primary/50",
                                        !slot.available && "opacity-30 cursor-not-allowed hover:border-border"
                                      )}
                                    >
                                      {slot.label || slot.time}
                                    </button>
                                  ))
                                ) : (
                                  <div className="col-span-3 text-sm text-destructive py-2">No slots available</div>
                                )}
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="budgetRange"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="font-sans uppercase tracking-wider text-xs text-foreground/70">Budget Range</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="bg-background border-border rounded-none focus:ring-primary">
                                    <SelectValue placeholder="Select budget" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-card border-border">
                                  <SelectItem value="under_2l">Under ₹2L</SelectItem>
                                  <SelectItem value="2l_to_5l">₹2L – 5L</SelectItem>
                                  <SelectItem value="5l_to_10l">₹5L – 10L</SelectItem>
                                  <SelectItem value="above_10l">₹10L+</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="projectLocation"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="font-sans uppercase tracking-wider text-xs text-foreground/70">Project Location / City</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g. Amroha, Moradabad" className="bg-background border-border rounded-none focus-visible:ring-primary" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="message"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="font-sans uppercase tracking-wider text-xs text-foreground/70">Message (Optional)</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Briefly describe your project..." 
                                className="bg-background border-border rounded-none focus-visible:ring-primary resize-none h-24" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button 
                        type="submit" 
                        disabled={createBooking.isPending}
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-none h-14 font-serif text-lg tracking-wide"
                        data-testid="booking-submit"
                      >
                        {createBooking.isPending ? (
                          <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Submitting Request...</>
                        ) : (
                          "Confirm Booking Request"
                        )}
                      </Button>

                    </form>
                  </Form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
