import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import { useStore } from '../store/useStore';
import { CheckCircle2, TrendingUp, Award, Zap } from 'lucide-react';

// Swiper styles
import 'swiper/css';
import 'swiper/css/pagination';

export default function AchievementsCarousel() {
  const { theme } = useStore();

  const achievements = [
    {
      icon: <CheckCircle2 className="text-emerald-500" size={32} />,
      title: "1,240+ Roads Repaired",
      stat: "94% Repair Rate",
      desc: "Through continuous monitoring, active community logging, and rapid contractor notifications, over a thousand road failures have been patched.",
      gradient: "from-emerald-500/20 to-teal-500/5"
    },
    {
      icon: <TrendingUp className="text-blue-500" size={32} />,
      title: "AI Response in < 2 mins",
      stat: "Instant Classification",
      desc: "Our high-performance natural language model analyses reported incidents instantly, creating map nodes and triggering automated city notifications.",
      gradient: "from-blue-500/20 to-indigo-500/5"
    },
    {
      icon: <Award className="text-amber-500" size={32} />,
      title: "Top Smart City Choice",
      stat: "4.9/5 Rating",
      desc: "Adopted by Chennai Municipal Corporation as the official platform for active citizen-participation in complaint resolution and road safety audits.",
      gradient: "from-amber-500/20 to-orange-500/5"
    },
    {
      icon: <Zap className="text-purple-500" size={32} />,
      title: "35% Accident Reduction",
      stat: "Safety Amplified",
      desc: "Preemptive detection of loose gravel, deep potholes, and dark streets has significantly minimized collision risks in Velachery municipality.",
      gradient: "from-purple-500/20 to-pink-500/5"
    }
  ];

  return (
    <div className="w-full py-8">
      <Swiper
        modules={[Autoplay, Pagination]}
        spaceBetween={24}
        slidesPerView={1}
        breakpoints={{
          640: { slidesPerView: 1 },
          768: { slidesPerView: 2 },
          1024: { slidesPerView: 3 }
        }}
        autoplay={{
          delay: 4000,
          disableOnInteraction: false,
        }}
        pagination={{ clickable: true, el: '.custom-pagination' }}
        loop={true}
        className="w-full"
      >
        {achievements.map((item, idx) => (
          <SwiperSlide key={idx}>
            <div className={`p-8 rounded-2xl h-full border transition-all duration-300 transform hover:-translate-y-2 hover:shadow-premium ${
              theme === 'dark'
                ? 'bg-dark-card/65 border-dark-border/80 text-white glass-panel'
                : 'bg-light-sidebar border-light-border/60 text-light-text glass-panel-light shadow-premium-light'
            }`}>
              {/* Card Header */}
              <div className="flex items-center justify-between mb-5">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${item.gradient} border border-white/5`}>
                  {item.icon}
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full">
                  {item.stat}
                </span>
              </div>

              {/* Card Details */}
              <h3 className="font-bold text-xl mb-3 tracking-tight">{item.title}</h3>
              <p className={`text-sm leading-relaxed ${
                theme === 'dark' ? 'text-dark-textMuted' : 'text-light-textMuted'
              }`}>
                {item.desc}
              </p>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Swiper Pagination indicator */}
      <div className="custom-pagination flex justify-center gap-2 mt-8"></div>
    </div>
  );
}
