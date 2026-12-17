"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import Autoplay from "embla-carousel-autoplay";
import { ArrowRight } from "lucide-react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";

const HERO_SLIDES = [
  {
    id: 1,
    title: "Power Up Your Everyday",
    subtitle: "Discover the latest laptops, phones, and accessories.",
    image:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?q=80&w=2070&auto=format&fit=crop",
    link: "/products?category=laptops",
  },
  {
    id: 2,
    title: "Audio That Moves You",
    subtitle: "Experience premium sound with noise-canceling tech.",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=2070&auto=format&fit=crop",
    link: "/products?category=audio",
  },
  {
    id: 3,
    title: "Next-Gen Smartphones",
    subtitle: "Upgrade your digital lifestyle with the newest releases.",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=2070&auto=format&fit=crop",
    link: "/products?category=phones",
  },
];

const AUTOPLAY_DELAY = 5000;

export function HeroCarousel() {
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);

  const plugin = React.useRef(
    Autoplay({ delay: AUTOPLAY_DELAY, stopOnInteraction: true }),
  );

  React.useEffect(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());

    const onSelect = () => setCurrent(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <section className="w-full">
      <Carousel
        setApi={setApi}
        plugins={[plugin.current]}
        // FIX: overflow-hidden rounded-3xl on root keeps corners rounded during slide transitions
        className="w-full group relative overflow-hidden rounded-3xl border-0 outline-none focus-visible:outline-none"
        onMouseEnter={() => {
          plugin.current.stop();
          setIsPaused(true);
        }}
        onMouseLeave={() => {
          plugin.current.play();
          setIsPaused(false);
        }}
        opts={{ loop: true }}
      >
        {/* FIX: remove default -ml-4 spacing to prevent white seam */}
        <CarouselContent className="-ml-0 border-0 outline-none">
          {HERO_SLIDES.map((slide, index) => (
            <CarouselItem key={slide.id} className="pl-0 border-0 outline-none">
              <div className="group/slide relative isolate h-[420px] w-full overflow-hidden rounded-3xl border-0 bg-black outline-none ring-0 sm:h-[500px] lg:h-[580px]">
                {/* Background image */}
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  className="object-cover transition-transform duration-[8000ms] ease-out group-hover/slide:scale-110"
                />

                {/* Dark image overlay */}
                <div className="absolute inset-0 bg-black/40" />

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />

                {/* Bottom gradient for mobile */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent sm:hidden" />

                {/* Content */}
                <div className="absolute inset-0 z-10 flex items-center px-6 py-12 sm:px-12 lg:px-20">
                  <div className="max-w-xl space-y-6">
                    <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-7xl">
                      {slide.title}
                    </h2>

                    <p className="max-w-md text-sm leading-7 text-white/75 sm:text-base lg:text-lg">
                      {slide.subtitle}
                    </p>

                    <Link
                      href={slide.link}
                      className="group/btn relative inline-flex h-12 items-center gap-3 overflow-hidden rounded-full border border-white/60 bg-white/20 px-8 text-sm font-semibold text-white shadow-lg shadow-black/10 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:bg-white/35 hover:shadow-xl active:scale-95"
                    >
                      <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover/btn:translate-x-full" />

                      <span className="relative">Shop Now</span>

                      <ArrowRight className="relative size-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        <div className="opacity-0 transition-opacity duration-300 group-hover:opacity-100 hidden sm:block">
          <CarouselPrevious className="left-4 h-10 w-10 border-none bg-white/20 text-white backdrop-blur-md hover:bg-white/40" />
          <CarouselNext className="right-4 h-10 w-10 border-none bg-white/20 text-white backdrop-blur-md hover:bg-white/40" />
        </div>

        {/* === Smooth Autoplay Progress Bar === */}
        <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => api?.scrollTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`relative h-1.5 overflow-hidden rounded-full transition-all duration-500 ${
                current === i
                  ? "w-10 bg-white/30"
                  : "w-1.5 bg-white/40 hover:bg-white/70"
              }`}
            >
              {current === i && (
                <span
                  key={`${current}-${isPaused}`}
                  className="absolute inset-y-0 left-0 rounded-full bg-white"
                  style={{
                    animation: `progress ${AUTOPLAY_DELAY}ms linear forwards`,
                    animationPlayState: isPaused ? "paused" : "running",
                  }}
                />
              )}
            </button>
          ))}
        </div>
        <style jsx>{`
          @keyframes progress {
            from {
              width: 0%;
            }
            to {
              width: 100%;
            }
          }
        `}</style>
      </Carousel>
    </section>
  );
}