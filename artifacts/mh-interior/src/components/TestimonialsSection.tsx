import React, { useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const testimonials = [
  { name: 'Rahul Sharma', city: 'Amroha', rating: 5, quote: 'MH Interior Design completely transformed our old family home into a modern masterpiece while preserving its soul. The attention to detail is unmatched.' },
  { name: 'Priya Verma', city: 'Moradabad', rating: 5, quote: 'The team was incredibly professional. They delivered our modular kitchen on time and exactly as shown in the 3D renders. Absolutely delighted!' },
  { name: 'Vikram Singh', city: 'Gajraula', rating: 5, quote: 'We hired them for our office space. The way they optimized the layout has genuinely improved our team\'s productivity. Highly recommended.' },
  { name: 'Neha Gupta', city: 'Amroha', rating: 5, quote: 'From the first consultation to the final handover, everything felt premium. The false ceiling designs are the talk of every party we host.' },
  { name: 'Anil Kumar', city: 'Hasanpur', rating: 5, quote: 'Affordable luxury is the perfect way to describe them. They respected our budget but gave us a home that looks like a high-end luxury villa.' },
  { name: 'Meera Rajput', city: 'Amroha', rating: 5, quote: 'Their Vastu-compliant designs brought such a peaceful energy to our new house. The bespoke furniture fits perfectly. Thank you team!' },
];

export const TestimonialsSection: React.FC = () => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' });
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };

    emblaApi.on('select', onSelect);
    
    // Auto scroll
    const interval = setInterval(() => {
      emblaApi.scrollNext();
    }, 5000);

    return () => {
      clearInterval(interval);
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  return (
    <section id="testimonials" className="py-24 bg-background relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="container mx-auto px-4 md:px-8 relative z-10">
        <div className="text-center mb-16">
          <motion.h2 
            className="font-serif text-3xl md:text-5xl font-bold mb-4 text-foreground"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Client Stories
          </motion.h2>
          <motion.div 
            className="w-20 h-1 bg-primary mx-auto"
            initial={{ width: 0 }}
            whileInView={{ width: 80 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          />
        </div>

        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex -ml-4">
            {testimonials.map((item, index) => (
              <div key={index} className="flex-[0_0_100%] md:flex-[0_0_50%] lg:flex-[0_0_33.333%] pl-4 min-w-0">
                <Card className="h-full bg-card/80 backdrop-blur-md border-border/50 rounded-none relative">
                  <Quote className="absolute top-6 right-6 w-12 h-12 text-primary/10" />
                  <CardContent className="p-8 flex flex-col h-full">
                    <div className="flex gap-1 mb-6">
                      {[...Array(item.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-primary text-primary" />
                      ))}
                    </div>
                    <p className="font-sans text-foreground/80 font-light italic mb-8 flex-grow">"{item.quote}"</p>
                    <div className="mt-auto">
                      <h4 className="font-serif font-bold text-foreground text-lg">{item.name}</h4>
                      <p className="font-sans text-sm text-primary uppercase tracking-wider">{item.city}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center mt-12 gap-3">
          {testimonials.map((_, idx) => (
            <button
              key={idx}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                idx === selectedIndex ? 'bg-primary w-8' : 'bg-border hover:bg-primary/50'
              }`}
              onClick={() => emblaApi?.scrollTo(idx)}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
