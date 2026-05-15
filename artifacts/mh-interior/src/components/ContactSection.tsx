import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const ContactSection: React.FC = () => {
  return (
    <section id="contact" className="py-24 bg-card border-t border-border/50">
      <div className="container mx-auto px-4 md:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-serif text-3xl md:text-5xl font-bold mb-6 text-foreground">
              Let's Discuss <br /> Your Space
            </h2>
            <div className="w-20 h-1 bg-primary mb-8" />
            <p className="font-sans text-foreground/70 font-light text-lg mb-10">
              Visit our Amroha studio or reach out to us via phone or email. We look forward to crafting something extraordinary together.
            </p>

            <div className="flex flex-col gap-6 mb-12">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <MapPin className="text-primary w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-foreground mb-1">Studio Location</h4>
                  <p className="font-sans text-foreground/60 text-sm">Amroha, Uttar Pradesh, India</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Phone className="text-primary w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-foreground mb-1">Call Us</h4>
                  <p className="font-sans text-foreground/60 text-sm">
                    <a href="tel:+919876543210" className="hover:text-primary transition-colors">+91 98765 43210</a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Mail className="text-primary w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-foreground mb-1">Email</h4>
                  <p className="font-sans text-foreground/60 text-sm">
                    <a href="mailto:info@mhinteriordesign.com" className="hover:text-primary transition-colors">info@mhinteriordesign.com</a>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Clock className="text-primary w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-foreground mb-1">Working Hours</h4>
                  <p className="font-sans text-foreground/60 text-sm">Mon–Sat: 10:00 AM – 7:00 PM</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Map Embed */}
          <motion.div
            className="h-[400px] lg:h-auto min-h-[400px] w-full border border-border/50 bg-background relative overflow-hidden"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            {/* Using an iframe to embed Amroha Map */}
            <iframe 
              src="https://maps.google.com/maps?q=Amroha,Uttar%20Pradesh,India&t=m&z=13&output=embed&iwloc=near" 
              width="100%" 
              height="100%" 
              style={{ border: 0, filter: 'grayscale(1) invert(1) contrast(0.8)' }} 
              allowFullScreen={true} 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              title="MH Interior Design Location Map"
            />
            {/* The filter above makes the Google map dark to match the theme */}
          </motion.div>

        </div>
      </div>

      {/* WhatsApp Floating Button */}
      <a 
        href="https://wa.me/919876543210" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-6 left-6 z-50 w-14 h-14 bg-green-500 text-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform duration-300"
        aria-label="Chat on WhatsApp"
        data-testid="whatsapp-button"
      >
        <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="css-i6dzq1"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
      </a>
    </section>
  );
};
